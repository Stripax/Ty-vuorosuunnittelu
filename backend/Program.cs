using System.Text.Json;
using Dapper;
using Microsoft.Data.Sqlite;
using ShiftPlanner;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls(builder.Configuration["urls"] ?? "http://localhost:5073");
var app = builder.Build();
var json = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var databasePath = builder.Configuration["Planner:DatabasePath"]
    ?? Path.Combine(builder.Environment.ContentRootPath, "..", "database", "planner.db");
databasePath = Path.GetFullPath(databasePath);
Directory.CreateDirectory(Path.GetDirectoryName(databasePath)!);
var connectionString = new SqliteConnectionStringBuilder { DataSource = databasePath }.ToString();
using (var connection = new SqliteConnection(connectionString))
{
    connection.Execute("CREATE TABLE IF NOT EXISTS Workspace (Id INTEGER PRIMARY KEY CHECK(Id=1), Version INTEGER NOT NULL, Data TEXT NOT NULL)");
    connection.Execute("INSERT OR IGNORE INTO Workspace VALUES (1, 0, @Data)", new { Data = JsonSerializer.Serialize(new Workspace(), json) });
}

Workspace ReadWorkspace(SqliteConnection connection, SqliteTransaction? transaction = null)
{
    var row = connection.QuerySingle<(long Version, string Data)>("SELECT Version, Data FROM Workspace WHERE Id=1", transaction: transaction);
    var state = JsonSerializer.Deserialize<Workspace>(row.Data, json)!;
    state.Version = row.Version;
    Workflow.Normalize(state);
    return state;
}
app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
app.MapGet("/api/workspace", () =>
{
    using var connection = new SqliteConnection(connectionString);
    return Results.Ok(ReadWorkspace(connection));
});
app.MapPost("/api/evaluate", (Workspace state) => {
    using var connection = new SqliteConnection(connectionString);
    return Results.Ok(Planner.Evaluate(state, ReadWorkspace(connection)));
});
app.MapPut("/api/workspace", (Workspace state) =>
{
    using var connection = new SqliteConnection(connectionString);
    connection.Open();
    using var transaction = connection.BeginTransaction();
    var persisted = ReadWorkspace(connection, transaction);
    if (persisted.Version != state.Version) return Results.Conflict(new { message = "Tietoja on muutettu toisessa ikkunassa. Kopioi tarvittavat muutokset talteen ja lataa tallennetut tiedot uudelleen." });
    state.Requests = persisted.Requests;
    state.Absences = persisted.Absences;
    state.Notifications = persisted.Notifications;
    var initialReport = Planner.Evaluate(state, persisted);
    if (initialReport.Errors.Count > 0) return Results.BadRequest(new { message = "Tarkista tiedot ennen tallennusta.", errors = initialReport.Errors });
    if (state.Requests.Any(r => (r.Status is "pending" or "awaitingEmployee" || r.Status == "approved" && r.Kind == "shift" && r.AppliedDates.Count < r.EndDate.DayNumber - r.StartDate.DayNumber + 1)
        && (!state.Employees.Any(e => e.Id == r.EmployeeId) || r.OtherEmployeeId != "" && !state.Employees.Any(e => e.Id == r.OtherEmployeeId)))
        || state.Absences.Any(a => a.Active && !state.Employees.Any(e => e.Id == a.EmployeeId)))
        return Results.BadRequest(new { message = "Työntekijällä on odottavia pyyntöjä tai vahvistettu poissaolo. Työntekijää ei voi vielä poistaa." });
    Workflow.Normalize(state);
    try { Workflow.ApplyFutureWishes(state); }
    catch (InvalidOperationException e) { return Results.BadRequest(new { message = e.Message }); }
    var report = Planner.Evaluate(state, persisted);
    if (report.Errors.Count > 0) return Results.BadRequest(new { message = "Tarkista tiedot ennen tallennusta.", errors = report.Errors });
    Workflow.NotifyPlanChanges(persisted, state);
    var changed = connection.Execute("UPDATE Workspace SET Version=Version+1, Data=@Data WHERE Id=1 AND Version=@Version",
        new { state.Version, Data = JsonSerializer.Serialize(state, json) }, transaction);
    if (changed == 0) return Results.Conflict(new { message = "Tietoja on muutettu toisessa ikkunassa. Kopioi tarvittavat muutokset talteen ja lataa tallennetut tiedot uudelleen." });
    state.Version++;
    transaction.Commit();
    return Results.Ok(state);
});
app.MapGet("/api/portal", (string employeeId) =>
{
    using var connection = new SqliteConnection(connectionString);
    var state = ReadWorkspace(connection);
    if (!state.Employees.Any(e => e.Id == employeeId)) return Results.NotFound(new { message = "Valitse työntekijä." });
    return Results.Ok(Workflow.Portal(state, employeeId));
});
app.MapPost("/api/workflow", (WorkflowCommand command) =>
{
    using var connection = new SqliteConnection(connectionString);
    connection.Open();
    using var transaction = connection.BeginTransaction();
    var state = ReadWorkspace(connection, transaction);
    if (state.Version != command.Version) return Results.Conflict(new { message = "Tietoja on muutettu. Päivitä näkymä ja yritä uudelleen." });
    var previous = Workflow.Copy(state);
    try
    {
        Workflow.Execute(state, command);
        var report = Planner.Evaluate(state, previous);
        if (report.Errors.Count > 0) return Results.BadRequest(new { errors = report.Errors });
        Workflow.NotifyPlanChanges(previous, state);
        connection.Execute("UPDATE Workspace SET Version=Version+1, Data=@Data WHERE Id=1", new { Data = JsonSerializer.Serialize(state, json) }, transaction);
        state.Version++;
        transaction.Commit();
        return Results.Ok(command.Role == "planner" ? (object)state : Workflow.Portal(state, command.EmployeeId));
    }
    catch (InvalidOperationException e) { return Results.BadRequest(new { message = e.Message }); }
});
app.MapPost("/api/auto-plan", (AutoPlanInput input) =>
{
    using var connection = new SqliteConnection(connectionString);
    var persisted = ReadWorkspace(connection);
    var candidate = input.Workspace;
    if (candidate.Version != persisted.Version) return Results.Conflict(new { message = "Tiedot ovat muuttuneet. Päivitä työtila ennen automaattisuunnittelua." });
    candidate.Requests = Workflow.Copy(persisted.Requests);
    candidate.Absences = Workflow.Copy(persisted.Absences);
    candidate.Notifications = Workflow.Copy(persisted.Notifications);
    try { return Results.Ok(AutoPlanner.Generate(candidate, input.PlanId, input.ReplaceExisting, persisted)); }
    catch (InvalidOperationException e) { return Results.BadRequest(new { message = e.Message }); }
});
app.Run();
