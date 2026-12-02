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
    var report = Planner.Evaluate(state, persisted);
    if (report.Errors.Count > 0) return Results.BadRequest(new { message = "Tarkista tiedot ennen tallennusta.", errors = report.Errors });
    var changed = connection.Execute("UPDATE Workspace SET Version=Version+1, Data=@Data WHERE Id=1 AND Version=@Version",
        new { state.Version, Data = JsonSerializer.Serialize(state, json) }, transaction);
    if (changed == 0) return Results.Conflict(new { message = "Tietoja on muutettu toisessa ikkunassa. Kopioi tarvittavat muutokset talteen ja lataa tallennetut tiedot uudelleen." });
    state.Version++;
    transaction.Commit();
    return Results.Ok(state);
});
app.Run();
