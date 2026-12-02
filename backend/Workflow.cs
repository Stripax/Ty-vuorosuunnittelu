using System.Text.Json;

namespace ShiftPlanner;

public sealed class WorkRequest
{
    public string Id { get; set; } = "";
    public string EmployeeId { get; set; } = "";
    public string Kind { get; set; } = "shift";
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Code { get; set; } = "";
    public string ShiftTypeId { get; set; } = "";
    public string DepartmentId { get; set; } = "";
    public string StartTime { get; set; } = "";
    public string EndTime { get; set; } = "";
    public string Comment { get; set; } = "";
    public string Status { get; set; } = "pending";
    public string Reason { get; set; } = "";
    public string PlanId { get; set; } = "";
    public string TargetAbsenceId { get; set; } = "";
    public string OtherEmployeeId { get; set; } = "";
    public string AssignmentId { get; set; } = "";
    public string OtherAssignmentId { get; set; } = "";
    public Assignment? Original { get; set; }
    public Assignment? OtherOriginal { get; set; }
    public List<Assignment> ReplacedAssignments { get; set; } = [];
    public List<DateOnly> AppliedDates { get; set; } = [];
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
public sealed class Absence
{
    public string Id { get; set; } = "";
    public string EmployeeId { get; set; } = "";
    public string Kind { get; set; } = "off";
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool Active { get; set; } = true;
    public string RequestId { get; set; } = "";
    public List<CreditDay> Credits { get; set; } = [];
}
public sealed record CreditDay(DateOnly Date, decimal Hours);
public sealed class Notice
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string EmployeeId { get; set; } = ""; // Empty means planner.
    public string Message { get; set; } = "";
    public bool Read { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
public sealed class WorkflowCommand
{
    public long Version { get; set; }
    public string Role { get; set; } = "employee";
    public string EmployeeId { get; set; } = "";
    public string Action { get; set; } = "";
    public string RequestId { get; set; } = "";
    public string NoticeId { get; set; } = "";
    public string Reason { get; set; } = "";
    public string PlanId { get; set; } = "";
    public WorkRequest? Request { get; set; }
}
public static class Workflow
{
    public static T Copy<T>(T value) => JsonSerializer.Deserialize<T>(JsonSerializer.Serialize(value))!;
    static void Require(bool condition, string message) { if (!condition) throw new InvalidOperationException(message); }
    public static bool Published(Plan plan) => plan.Status is "draft" or "ready";
    public static string KindLabel(string kind) => kind switch { "shift" => "Vuorotoive", "off" => "Vapaatoive", "leave" => "Lomatoive", "sick" => "Sairausilmoitus", "swap" => "Vuoronvaihto", "cancelAbsence" => "Poissaolon peruutus", "correctSick" => "Sairausilmoituksen korjaus", _ => kind };
    public static void Normalize(Workspace s)
    {
        foreach (var t in s.ShiftTypes) if (string.IsNullOrEmpty(t.Id)) t.Id = $"legacy-{t.Code}";
        foreach (var r in s.Requests) {
            var type = s.ShiftTypes.FirstOrDefault(t => t.Id == r.ShiftTypeId);
            if (type is not null) r.Code = type.Code;
        }
    }
    public static bool Blocks(Absence absence, Assignment a)
    {
        if (!absence.Active || absence.EmployeeId != a.EmployeeId || a.IsOff) return false;
        var from = absence.StartDate.ToDateTime(TimeOnly.MinValue);
        var until = absence.EndDate.AddDays(1).ToDateTime(absence.Kind == "sick" ? new TimeOnly(6, 0) : TimeOnly.MinValue);
        var overlap = (a.End < until ? a.End : until) - (a.Start > from ? a.Start : from);
        return absence.Kind == "sick" ? overlap > TimeSpan.Zero : overlap.TotalMinutes > 0 && overlap.TotalMinutes * 2 >= (a.End - a.Start).TotalMinutes;
    }
    public static bool IsAbsent(Workspace s, Assignment a) => s.Absences.Any(x => Blocks(x, a));
    public static bool IsAbsentDay(Workspace s, string employeeId, DateOnly date) => s.Absences.Any(a => a.Active && a.EmployeeId == employeeId && a.StartDate <= date && a.EndDate >= date)
        || s.Plans.SelectMany(p => p.Assignments).Any(a => a.EmployeeId == employeeId && Planner.Day(a) == date && IsAbsent(s, a));
    static void Notify(Workspace s, string employeeId, string message) => s.Notifications.Add(new() { EmployeeId = employeeId, Message = message });
    public static void NotifyPlanChanges(Workspace old, Workspace s)
    {
        foreach (var p in s.Plans) {
            var previous = old.Plans.FirstOrDefault(x => x.Id == p.Id);
            if (Published(p) && (previous is null || !Published(previous))) {
                foreach (var e in s.Employees) Notify(s, e.Id, $"Vuorolista {p.Name} on nähtävissä ({(p.Status == "draft" ? "luonnos" : "valmis")}).");
            } else if (previous is not null && Published(previous) && !Published(p)) {
                foreach (var e in s.Employees) Notify(s, e.Id, $"Vuorolista {p.Name} palautettiin suunnitteluun.");
            } else if (previous is not null && Published(p)) {
                foreach (var e in s.Employees) {
                    string Rows(Plan plan) => JsonSerializer.Serialize(plan.Assignments.Where(a => a.EmployeeId == e.Id).OrderBy(a => a.Id));
                    if (Rows(p) != Rows(previous) || previous.Status != p.Status || previous.Start != p.Start || previous.Weeks != p.Weeks || previous.Name != p.Name)
                        Notify(s, e.Id, $"Vuorolistaa {p.Name} on päivitetty. Tarkista omat vuorosi.");
                }
            }
        }
    }
    static Assignment? Find(Workspace s, string id) => s.Plans.SelectMany(p => p.Assignments).FirstOrDefault(a => a.Id == id);
    static bool Unchanged(Assignment? actual, Assignment? original) => actual is not null && original is not null
        && actual.Id == original.Id && actual.EmployeeId == original.EmployeeId && actual.DepartmentId == original.DepartmentId
        && actual.Start == original.Start && actual.End == original.End && actual.BreakMinutes == original.BreakMinutes && actual.IsOff == original.IsOff;
    static bool VisibleAssignment(Workspace s, Assignment a) => s.Plans.Any(p => Published(p) && p.Assignments.Any(x => x.Id == a.Id)) && !a.IsOff && !IsAbsent(s, a);
    public static Assignment MakeAssignment(Workspace s, WorkRequest r, DateOnly day)
    {
        var type = s.ShiftTypes.FirstOrDefault(t => t.Id == r.ShiftTypeId || (r.ShiftTypeId == "" && t.Code == r.Code));
        Require(type is not null && !type.IsOff, "Valitse käytössä oleva työvuorokoodi.");
        var startText = string.IsNullOrEmpty(type!.Start) ? r.StartTime : type.Start;
        var endText = string.IsNullOrEmpty(type.End) ? r.EndTime : type.End;
        Require(TimeOnly.TryParseExact(startText, "HH:mm", out var start) && TimeOnly.TryParseExact(endText, "HH:mm", out _), "Anna alku- ja loppuaika muodossa HH:mm.");
        var end = TimeOnly.ParseExact(endText, "HH:mm");
        Require(start != end, "Alku- ja loppuajan pitää olla eri.");
        var startDay = day; var endDay = day;
        if (end < start) { if ((1440 - start.ToTimeSpan().TotalMinutes) > end.ToTimeSpan().TotalMinutes) endDay = day.AddDays(1); else startDay = day.AddDays(-1); }
        var employee = s.Employees.First(e => e.Id == r.EmployeeId);
        return new() { Id = Guid.NewGuid().ToString(), EmployeeId = r.EmployeeId, DepartmentId = string.IsNullOrEmpty(r.DepartmentId) ? employee.HomeDepartmentId : r.DepartmentId,
            Code = type.Code, Start = startDay.ToDateTime(start), End = endDay.ToDateTime(end), BreakMinutes = type.BreakMinutes };
    }
    static void ApplyWish(Workspace s, WorkRequest r)
    {
        for (var date = r.StartDate; date <= r.EndDate; date = date.AddDays(1)) {
            if (r.AppliedDates.Contains(date)) continue;
            var plans = s.Plans.Where(p => (r.PlanId == "" || p.Id == r.PlanId) && p.Start <= date && p.Start.AddDays(p.Weeks * 7) > date).ToArray();
            if (plans.Length == 0) continue;
            Require(plans.Length == 1, "Ajalle on useita vuorolistoja. Valitse käsittelyssä kohdelista.");
            var plan = plans[0];
            if (r.Original is not null && !r.AppliedDates.Any()) Require(Unchanged(Find(s, r.AssignmentId), r.Original), "Alkuperäinen vuoro on muuttunut. Lähetä uusi muutosehdotus.");
            var assignment = MakeAssignment(s, r, date);
            r.ReplacedAssignments.AddRange(plan.Assignments.Where(a => a.EmployeeId == r.EmployeeId && Planner.Day(a) == date).Select(Copy));
            plan.Assignments.RemoveAll(a => a.EmployeeId == r.EmployeeId && Planner.Day(a) == date);
            plan.Assignments.Add(assignment); r.AppliedDates.Add(date);
        }
    }
    public static void ApplyFutureWishes(Workspace s) { foreach (var r in s.Requests.Where(r => r.Kind == "shift" && r.Status == "approved")) ApplyWish(s, r); }
    static void ConfirmAbsence(Workspace s, WorkRequest r)
    {
        var absence = new Absence { Id = Guid.NewGuid().ToString(), EmployeeId = r.EmployeeId, Kind = r.Kind == "correctSick" ? "sick" : r.Kind, StartDate = r.StartDate, EndDate = r.EndDate, RequestId = r.Id };
        var original = s.Plans.SelectMany(p => p.Assignments).Where(a => a.EmployeeId == r.EmployeeId).ToArray();
        if (absence.Kind != "off") {
            var dates = Enumerable.Range(0, r.EndDate.DayNumber - r.StartDate.DayNumber + 1).Select(i => r.StartDate.AddDays(i))
                .Concat(original.Where(a => Blocks(absence, a)).Select(Planner.Day)).Distinct();
            foreach (var date in dates) {
                var shifts = original.Where(a => !a.IsOff && Planner.Day(a) == date && Blocks(absence, a)).ToArray();
                var hours = shifts.Length > 0 ? Planner.WorkHours(shifts) : original.Any(a => a.IsOff && Planner.Day(a) == date)
                    || s.Plans.Any(p => Published(p) && p.Start <= date && p.Start.AddDays(p.Weeks * 7) > date) ? 0
                    : Planner.IsoDay(date) <= 5 ? s.Employees.First(e => e.Id == r.EmployeeId).WeeklyHours / 5m : 0;
                if (hours > 0) absence.Credits.Add(new(date, hours));
            }
        }
        s.Absences.Add(absence);
    }
    public static void Execute(Workspace s, WorkflowCommand c)
    {
        Require(c.Role is "planner" or "employee", "Valitse testirooli.");
        var planner = c.Role == "planner";
        Require(planner || s.Employees.Any(e => e.Id == c.EmployeeId), "Valitse työntekijä.");
        if (c.Action == "read") {
            var notice = s.Notifications.FirstOrDefault(n => n.Id == c.NoticeId && n.EmployeeId == (planner ? "" : c.EmployeeId));
            Require(notice is not null, "Ilmoitusta ei löytynyt."); notice!.Read = true; return;
        }
        if (c.Action == "submit") {
            Require(!planner && c.Request is not null, "Työntekijä lähettää pyynnön.");
            var input = c.Request!;
            Require(input.Kind is "shift" or "off" or "leave" or "sick" or "swap" or "cancelAbsence" or "correctSick", "Tuntematon pyyntötyyppi.");
            Require(input.StartDate.Year >= 2000 && input.EndDate.Year <= 2099 && input.EndDate >= input.StartDate && input.EndDate.DayNumber - input.StartDate.DayNumber <= 365, "Valitse enintään vuoden pituinen ajanjakso (2000–2099).");
            var existing = s.Requests.FirstOrDefault(r => r.Id == input.Id);
            Require(existing is null || (existing.EmployeeId == c.EmployeeId && existing.Status is "pending" or "awaitingEmployee"), "Vain omaa odottavaa pyyntöä voi muokata.");
            Require(existing is null || existing.Kind == input.Kind, "Pyyntötyyppiä ei voi vaihtaa muokkauksessa.");
            var r = new WorkRequest { Id = existing?.Id ?? Guid.NewGuid().ToString(), EmployeeId = c.EmployeeId, Kind = input.Kind,
                StartDate = input.StartDate, EndDate = input.EndDate, Code = input.Code, DepartmentId = input.DepartmentId,
                StartTime = input.StartTime, EndTime = input.EndTime, Comment = input.Comment.Trim(), PlanId = input.PlanId,
                AssignmentId = input.AssignmentId, OtherAssignmentId = input.OtherAssignmentId, TargetAbsenceId = input.TargetAbsenceId, CreatedAt = existing?.CreatedAt ?? DateTime.UtcNow };
            if (r.Kind != "shift") { r.Code = ""; r.DepartmentId = ""; r.StartTime = ""; r.EndTime = ""; r.PlanId = ""; }
            if (r.Kind == "shift") {
                var type = s.ShiftTypes.FirstOrDefault(t => t.Code == r.Code);
                Require(type is not null && !type.IsOff, "Valitse työvuorokoodi."); r.ShiftTypeId = type!.Id;
                var a = MakeAssignment(s, r, r.StartDate);
                Require(s.Departments.Any(d => d.Id == a.DepartmentId && (d.AllowedShiftCodes is null || d.AllowedShiftCodes.Contains(a.Code))), "Koodi ei ole osastolle sallittu.");
                if (r.AssignmentId != "") {
                    r.Original = Copy(Find(s, r.AssignmentId));
                    Require(r.Original is not null && r.Original.EmployeeId == r.EmployeeId && VisibleAssignment(s, r.Original), "Valitse oma näkyvä vuoro muutettavaksi.");
                    Require(r.StartDate == Planner.Day(r.Original!) && r.EndDate == r.StartDate, "Vuoron muutosehdotus koskee alkuperäisen vuoron päivää.");
                    r.PlanId = s.Plans.First(p => p.Assignments.Any(a => a.Id == r.AssignmentId)).Id;
                }
            }
            if (r.Kind == "swap") {
                var own = Find(s, r.AssignmentId); var other = Find(s, r.OtherAssignmentId);
                Require(own is not null && other is not null && own.EmployeeId == c.EmployeeId && other.EmployeeId != c.EmployeeId && VisibleAssignment(s, own) && VisibleAssignment(s, other), "Valitse oma ja toisen työntekijän näkyvä työvuoro.");
                r.Original = Copy(own!); r.OtherOriginal = Copy(other!); r.OtherEmployeeId = other!.EmployeeId; r.Status = "awaitingEmployee";
                r.StartDate = Planner.Day(own!); r.EndDate = r.StartDate;
                Notify(s, r.OtherEmployeeId, $"{s.Employees.First(e => e.Id == r.EmployeeId).Name} ehdottaa vuoronvaihtoa. Tarkista ehdotus.");
            }
            if (r.Kind is "cancelAbsence" or "correctSick") {
                var absence = s.Absences.FirstOrDefault(a => a.Id == r.TargetAbsenceId && a.Active && a.EmployeeId == c.EmployeeId);
                Require(absence is not null && (r.Kind == "correctSick" ? absence.Kind == "sick" : absence.Kind != "sick"), "Valitse oma aktiivinen poissaolo oikeasta tyypistä.");
                Require(!s.Requests.Any(x => x.Id != r.Id && x.TargetAbsenceId == r.TargetAbsenceId && x.Status == "pending"), "Poissaololle on jo odottava käsittelypyyntö.");
                if (r.Kind == "cancelAbsence") { r.StartDate = absence!.StartDate; r.EndDate = absence.EndDate; }
            }
            if (existing is not null) s.Requests.Remove(existing);
            s.Requests.Add(r);
            Notify(s, "", $"{KindLabel(r.Kind)}: {s.Employees.First(e => e.Id == r.EmployeeId).Name}, {r.StartDate:dd.MM.yyyy}–{r.EndDate:dd.MM.yyyy}.");
            return;
        }
        var request = s.Requests.FirstOrDefault(r => r.Id == c.RequestId);
        Require(request is not null, "Pyyntöä ei löytynyt."); var req = request!;
        if (c.Action == "withdraw") {
            Require(!planner && req.EmployeeId == c.EmployeeId && req.Status is "pending" or "awaitingEmployee", "Vain oman odottavan pyynnön voi perua.");
            req.Status = "cancelled";
            Notify(s, "", $"{KindLabel(req.Kind)} peruttiin.");
            if (req.OtherEmployeeId != "") Notify(s, req.OtherEmployeeId, "Vuoronvaihtoehdotus peruttiin.");
        } else if (c.Action is "peerAccept" or "peerReject") {
            Require(!planner && req.Kind == "swap" && req.Status == "awaitingEmployee" && req.OtherEmployeeId == c.EmployeeId, "Ehdotus ei odota hyväksyntääsi.");
            Require(c.Action == "peerAccept" || !string.IsNullOrWhiteSpace(c.Reason), "Anna hylkäyksen perustelu.");
            req.Status = c.Action == "peerAccept" ? "pending" : "rejected"; req.Reason = c.Reason.Trim();
            Notify(s, req.EmployeeId, c.Action == "peerAccept" ? "Toinen työntekijä hyväksyi vuoronvaihdon. Ehdotus odottaa suunnittelijaa." : $"Vuoronvaihto hylättiin: {req.Reason}");
            if (c.Action == "peerAccept") Notify(s, "", "Vuoronvaihto odottaa lopullista hyväksyntääsi.");
        } else {
            Require(planner && req.Status == "pending", "Vain suunnittelija voi käsitellä odottavan pyynnön. Vuoronvaihto tarvitsee ensin toisen työntekijän suostumuksen.");
            var sick = req.Kind is "sick" or "correctSick";
            Require(sick ? c.Action == "acknowledge" : c.Action is "approve" or "reject", "Sairausilmoitus kuitataan eikä sitä voi hylätä.");
            if (c.Action == "reject") { Require(!string.IsNullOrWhiteSpace(c.Reason), "Anna hylkäyksen perustelu."); req.Status = "rejected"; }
            else {
                if (req.Kind == "shift") { if (c.PlanId != "") req.PlanId = c.PlanId; ApplyWish(s, req); }
                else if (req.Kind == "swap") {
                    var own = Find(s, req.AssignmentId); var other = Find(s, req.OtherAssignmentId);
                    Require(Unchanged(own, req.Original) && Unchanged(other, req.OtherOriginal) && VisibleAssignment(s, own!) && VisibleAssignment(s, other!), "Vaihdettavat vuorot ovat muuttuneet. Lähettäkää uusi ehdotus.");
                    (own!.EmployeeId, other!.EmployeeId) = (other.EmployeeId, own.EmployeeId);
                } else if (req.Kind is "cancelAbsence" or "correctSick") {
                    var absence = s.Absences.FirstOrDefault(a => a.Id == req.TargetAbsenceId && a.Active && a.EmployeeId == req.EmployeeId);
                    Require(absence is not null, "Poissaolo on jo muuttunut."); absence!.Active = false;
                    if (req.Kind == "correctSick") ConfirmAbsence(s, req);
                } else ConfirmAbsence(s, req);
                req.Status = sick ? "acknowledged" : "approved";
            }
            req.Reason = c.Reason.Trim();
            Notify(s, req.EmployeeId, $"{KindLabel(req.Kind)}: {(req.Status == "rejected" ? $"hylätty – {req.Reason}" : sick ? "kuitattu" : "hyväksytty")}.");
            if (req.OtherEmployeeId != "") Notify(s, req.OtherEmployeeId, $"Vuoronvaihto: {(req.Status == "approved" ? "suunnittelija hyväksyi" : $"hylätty – {req.Reason}")}.");
        }
        req.UpdatedAt = DateTime.UtcNow;
    }
    public static object Portal(Workspace s, string employeeId)
    {
        var employee = s.Employees.FirstOrDefault(e => e.Id == employeeId);
        Require(employee is not null, "Työntekijää ei löytynyt.");
        var plans = s.Plans.Where(Published).ToArray();
        return new {
            s.Version, Employee = employee,
            Employees = s.Employees.Select(e => new { e.Id, e.Name, e.HomeDepartmentId }),
            Departments = s.Departments.Select(d => new { d.Id, d.Name, d.AllowedShiftCodes }), s.ShiftTypes,
            Plans = plans.Select(p => new { p.Id, p.Name, p.Start, p.Weeks, p.Status, Assignments = p.Assignments.Select(a => new {
                a.Id, a.EmployeeId, a.DepartmentId, Code = IsAbsent(s, a) ? "poissa" : a.Code, a.Start, a.End, a.BreakMinutes, a.IsOff, IsAbsent = IsAbsent(s, a)
            }) }),
            Absences = s.Absences.Where(a => a.Active).Select(a => new { a.Id, a.EmployeeId, a.StartDate, a.EndDate }),
            OwnAbsences = s.Absences.Where(a => a.Active && a.EmployeeId == employeeId),
            Requests = s.Requests.Where(r => r.EmployeeId == employeeId || r.OtherEmployeeId == employeeId),
            Notifications = s.Notifications.Where(n => n.EmployeeId == employeeId),
            Staffing = Planner.Evaluate(s, s).Staffing.Where(h => plans.Any(p => p.Id == h.PlanId)),
            Hours = Planner.Evaluate(s, s).Hours.Where(h => h.EmployeeId == employeeId && plans.Any(p => p.Id == h.PlanId))
        };
    }
}
