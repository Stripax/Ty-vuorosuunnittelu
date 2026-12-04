namespace ShiftPlanner;

public sealed class Workspace
{
    public long Version { get; set; }
    public string Environment { get; set; } = "Tehdas ja tuotantolaitokset";
    public string ThresholdMode { get; set; } = "people";
    public int Notice { get; set; } = 2;
    public int Warning { get; set; } = 4;
    public List<string> Arrangements { get; set; } = ["Kaksivuoro", "Kolmivuoro", "Viisivuoro"];
    public List<Department> Departments { get; set; } = [];
    public List<Employee> Employees { get; set; } = [];
    public List<ShiftType> ShiftTypes { get; set; } = [
        new() { Code = "A", Name = "Aamuvuoro", Start = "06:00", End = "14:00" },
        new() { Code = "B", Name = "Iltavuoro", Start = "14:00", End = "22:00" },
        new() { Code = "C", Name = "Yövuoro", Start = "22:00", End = "06:00" },
        new() { Code = "D", Name = "Vapaapäivä", IsOff = true }
    ];
    public List<Plan> Plans { get; set; } = [];
    public List<WorkRequest> Requests { get; set; } = [];
    public List<Absence> Absences { get; set; } = [];
    public List<Notice> Notifications { get; set; } = [];
    public List<Rotation> Rotations { get; set; } = [];
}
public sealed class Department
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string Arrangement { get; set; } = "Kolmivuoro";
    public string RotationId { get; set; } = "";
    public List<int> WorkingDays { get; set; } = [1, 2, 3, 4, 5];
    public int? Notice { get; set; }
    public int? Warning { get; set; }
    public List<TargetRule> Targets { get; set; } = [];
    public List<string>? AllowedShiftCodes { get; set; }
}
public sealed class TargetRule
{
    public string Code { get; set; } = "";
    public int Target { get; set; }
    public int? Weekday { get; set; }
    public DateOnly? Date { get; set; }
    public int? Notice { get; set; }
    public int? Warning { get; set; }
}
public sealed class Employee
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string HomeDepartmentId { get; set; } = "";
    public decimal WeeklyHours { get; set; } = 37.5m;
    public DateOnly? RotationStart { get; set; }
    public int RotationOffset { get; set; }
}
public sealed class ShiftType
{
    public string Id { get; set; } = "";
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public string Start { get; set; } = "06:00";
    public string End { get; set; } = "14:00";
    public int BreakMinutes { get; set; }
    public bool IsOff { get; set; }
}
public sealed class Plan
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public DateOnly Start { get; set; }
    public int Weeks { get; set; } = 3;
    public string Status { get; set; } = "inProgress";
    public List<Assignment> Assignments { get; set; } = [];
}
// Snapshot times and breaks protect existing lists from subsequent code edits.
public sealed class Assignment
{
    public string Id { get; set; } = "";
    public string EmployeeId { get; set; } = "";
    public string DepartmentId { get; set; } = "";
    public string Code { get; set; } = "";
    public DateTime Start { get; set; }
    public DateTime End { get; set; }
    public int BreakMinutes { get; set; }
    public bool IsOff { get; set; }
}
public sealed record Staffing(string PlanId, string DepartmentId, DateOnly Date, string Code, int Actual, int Target, string Level);
public sealed record Hours(string PlanId, string EmployeeId, decimal Work, decimal Credit, decimal Total, decimal Target, decimal Difference);
public sealed record Overlap(string PlanId, string EmployeeId, string FirstId, string SecondId, string Message);
public sealed class Report
{
    public List<string> Errors { get; } = [];
    public List<Staffing> Staffing { get; } = [];
    public List<Hours> Hours { get; } = [];
    public List<Overlap> Overlaps { get; } = [];
}
public static class Planner
{
    public static DateOnly Day(Assignment a)
    {
        if (a.IsOff || a.Start.Date == a.End.Date) return DateOnly.FromDateTime(a.Start);
        return (a.Start.Date.AddDays(1) - a.Start) > (a.End - a.End.Date)
            ? DateOnly.FromDateTime(a.Start) : DateOnly.FromDateTime(a.End);
    }

    // Break minutes are spread proportionally. Overlapping department bookings
    // contribute the highest paid fraction at an instant, rather than being summed.
    public static decimal WorkHours(IEnumerable<Assignment> source)
    {
        var shifts = source.Where(a => !a.IsOff).ToArray();
        var points = shifts.SelectMany(a => new[] { a.Start, a.End }).Distinct().Order().ToArray();
        decimal minutes = 0;
        for (var i = 1; i < points.Length; i++)
        {
            var active = shifts.Where(a => a.Start <= points[i - 1] && a.End >= points[i]).ToArray();
            if (active.Length == 0) continue;
            var fraction = active.Max(a => 1m - a.BreakMinutes / (decimal)(a.End - a.Start).TotalMinutes);
            minutes += (decimal)(points[i] - points[i - 1]).TotalMinutes * fraction;
        }
        return Math.Round(minutes / 60m, 2, MidpointRounding.AwayFromZero);
    }
    public static int IsoDay(DateOnly date) => date.DayOfWeek == DayOfWeek.Sunday ? 7 : (int)date.DayOfWeek;
    public static TargetRule? Target(Department d, string code, DateOnly date) => d.Targets
        .Where(t => t.Code == code && (t.Date == date || (t.Date is null && (t.Weekday == IsoDay(date) || t.Weekday is null))))
        .OrderByDescending(t => t.Date.HasValue ? 2 : t.Weekday.HasValue ? 1 : 0).FirstOrDefault();
    public static string Level(int actual, int target, string mode, int notice, int warning)
    {
        var deficit = target - actual;
        if (deficit <= 0) return "ok";
        int Limit(int n) => mode == "percent" ? (int)Math.Ceiling(target * n / 100m) : n;
        return deficit >= Limit(warning) ? "warning" : deficit >= Limit(notice) ? "notice" : "ok";
    }
    public static Report Evaluate(Workspace s, Workspace? persisted = null)
    {
        var r = new Report();
        void Error(bool condition, string message) { if (condition) r.Errors.Add(message); }
        if (s.Departments is null || s.Employees is null || s.ShiftTypes is null || s.Plans is null)
        { r.Errors.Add("Perustietoluettelot eivät saa olla null-arvoja."); return r; }
        if (s.Departments.Any(d => d is null || d.Name is null || d.Id is null || d.Targets is null || d.Targets.Any(t => t is null || t.Code is null))
            || s.Employees.Any(e => e is null || e.Id is null || e.Name is null || e.HomeDepartmentId is null)
            || s.ShiftTypes.Any(t => t is null || t.Code is null || t.Name is null)
            || s.Plans.Any(p => p is null || p.Id is null || p.Name is null || p.Assignments is null || p.Assignments.Any(a => a is null || a.Id is null)))
        { r.Errors.Add("Perustiedoissa on puuttuva tietue tai pakollinen kenttä."); return r; }
        Error(!new[] { "Tehdas ja tuotantolaitokset", "Sairaalat ja terveydenhuolto", "Kaupat ja vähittäismyynti", "Muu" }.Contains(s.Environment), "Valitse työympäristö.");
        Error(s.ThresholdMode is not ("people" or "percent"), "Tuntematon ilmoitusrajojen tapa.");
        Error(s.Arrangements is null || s.Arrangements.Any(string.IsNullOrWhiteSpace)
            || s.Arrangements.Any(x => x.Trim().Equals("Muu", StringComparison.OrdinalIgnoreCase))
            || s.Arrangements.Distinct(StringComparer.OrdinalIgnoreCase).Count() != s.Arrangements.Count,
            "Vuorojärjestelyjen nimien pitää olla yksilöllisiä. Muu on erillinen vakiovaihtoehto.");
        bool InvalidLimits(int n, int w) => n < 1 || w < n || (s.ThresholdMode == "percent" && w > 100);
        Error(InvalidLimits(s.Notice, s.Warning), "Ilmoitusrajojen pitää olla positiivisia ja varoitusrajan vähintään huomautusraja (prosenteissa enintään 100).");
        void Ids(IEnumerable<string> ids, string kind) {
            var values = ids.ToArray();
            Error(values.Any(string.IsNullOrWhiteSpace) || values.Distinct().Count() != values.Length, $"{kind}: tunniste puuttuu tai esiintyy useasti.");
        }
        Ids(s.Departments.Select(d => d.Id), "Osastot"); Ids(s.Employees.Select(e => e.Id), "Työntekijät");
        Ids(s.ShiftTypes.Select(t => t.Code), "Vuorokoodit"); Ids(s.Plans.Select(p => p.Id), "Listat");
        r.Errors.AddRange(AutoPlanner.ValidateRotations(s));
        foreach (var t in s.ShiftTypes)
        {
            Error(t.Code.Length != 1 || t.Code[0] < 'A' || t.Code[0] > 'R' || string.IsNullOrWhiteSpace(t.Name), "Vuorokoodin pitää olla A–R ja sillä pitää olla nimi.");
            if (!t.IsOff && string.IsNullOrEmpty(t.Start) && string.IsNullOrEmpty(t.End)) {
                Error(t.BreakMinutes < 0 || t.BreakMinutes >= 1440, $"{t.Code}: tarkista palkaton tauko.");
                continue;
            }
            if (!TimeOnly.TryParseExact(t.Start, "HH:mm", out var start) || !TimeOnly.TryParseExact(t.End, "HH:mm", out var end))
                r.Errors.Add($"{t.Code}: tarkista kellonajat.");
            else if (!t.IsOff) {
                var duration = (end.ToTimeSpan() - start.ToTimeSpan()).TotalMinutes;
                if (duration < 0) duration += 1440;
                Error(duration == 0 || t.BreakMinutes < 0 || t.BreakMinutes >= duration, $"{t.Code}: tarkista kesto ja palkaton tauko.");
            }
        }
        foreach (var d in s.Departments)
        {
            if (d.Targets is null || d.WorkingDays is null) { r.Errors.Add("Osaston asetukset puuttuvat."); continue; }
            Error(string.IsNullOrWhiteSpace(d.Name), "Osaston nimi puuttuu.");
            Error(string.IsNullOrWhiteSpace(d.Arrangement), $"{d.Name}: vuorojärjestelyn nimi puuttuu.");
            Error(d.AllowedShiftCodes is not null && (d.AllowedShiftCodes.Distinct().Count() != d.AllowedShiftCodes.Count || d.AllowedShiftCodes.Any(code => !s.ShiftTypes.Any(t => t.Code == code))), $"{d.Name}: sallituissa vuoroissa on tuntematon tai toistuva koodi.");
            Error(d.WorkingDays.Any(x => x < 1 || x > 7), $"{d.Name}: virheellinen viikonpäivä.");
            Error(InvalidLimits(d.Notice ?? s.Notice, d.Warning ?? s.Warning), $"{d.Name}: tarkista ilmoitusrajat.");
            Error(d.Targets.GroupBy(t => (t.Code, t.Weekday, t.Date)).Any(g => g.Count() > 1), $"{d.Name}: sama henkilöstötavoite on määritelty useasti.");
            foreach (var t in d.Targets) {
                Error(!s.ShiftTypes.Any(x => x.Code == t.Code && !x.IsOff) || t.Target < 0 || (t.Weekday.HasValue && (t.Weekday < 1 || t.Weekday > 7)) || (t.Date.HasValue && t.Weekday.HasValue), $"{d.Name}: tarkista vuoron henkilöstötavoite.");
                Error(InvalidLimits(t.Notice ?? d.Notice ?? s.Notice, t.Warning ?? d.Warning ?? s.Warning), $"{d.Name}/{t.Code}: tarkista ilmoitusrajat.");
            }
        }
        foreach (var e in s.Employees) {
            Error(string.IsNullOrWhiteSpace(e.Name) || !s.Departments.Any(d => d.Id == e.HomeDepartmentId), "Työntekijän nimi tai kotiosasto puuttuu.");
            Error(e.WeeklyHours < 0 || e.WeeklyHours > 168, $"{e.Name}: viikkotavoitteen pitää olla 0–168 tuntia.");
        }
        var validAssignments = new Dictionary<string, List<Assignment>>();
        foreach (var p in s.Plans)
        {
            var invalidPlan = string.IsNullOrWhiteSpace(p.Name) || p.Weeks < 1 || p.Weeks > 12 || p.Start.Year < 2000 || p.Start.Year > 2099;
            Error(invalidPlan, "Listan nimi, aloituspäivä (2000–2099) tai kesto (1–12 viikkoa) on virheellinen.");
            Error(p.Status is not ("inProgress" or "draft" or "ready"), $"{p.Name}: listan tilan pitää olla keskeneräinen, luonnos tai valmis.");
            if (invalidPlan) continue;
            if (p.Assignments is null) { r.Errors.Add("Listan vuorot puuttuvat."); continue; }
            Ids(p.Assignments.Select(a => a.Id), "Vuoromerkinnät");
            var valid = new List<Assignment>();
            foreach (var a in p.Assignments)
            {
                var duration = (a.End - a.Start).TotalMinutes;
                var bad = duration <= 0 || duration > 1440 || a.BreakMinutes < 0 || a.BreakMinutes >= duration
                    || !s.Employees.Any(e => e.Id == a.EmployeeId) || !s.Departments.Any(d => d.Id == a.DepartmentId)
                    || !s.ShiftTypes.Any(t => t.Code == a.Code) || a.Start.Kind != DateTimeKind.Unspecified || a.End.Kind != DateTimeKind.Unspecified;
                Error(bad, $"{p.Name}: vuoromerkinnän tiedot ovat virheelliset.");
                if (bad) continue;
                var department = s.Departments.First(d => d.Id == a.DepartmentId);
                var historical = persisted?.Plans.SelectMany(x => x.Assignments).Any(old => old.Id == a.Id && old.EmployeeId == a.EmployeeId
                    && old.DepartmentId == a.DepartmentId && old.Start == a.Start && old.End == a.End && old.BreakMinutes == a.BreakMinutes && old.IsOff == a.IsOff) ?? false;
                // A policy change and pre-existing unsaved bookings may be saved together.
                // Subsequent additions are checked against the now-persisted policy too.
                var previousDepartment = persisted?.Departments.FirstOrDefault(d => d.Id == a.DepartmentId);
                var policyChanged = previousDepartment is not null && (previousDepartment.AllowedShiftCodes is null
                    ? department.AllowedShiftCodes is not null : department.AllowedShiftCodes is null || !previousDepartment.AllowedShiftCodes.ToHashSet().SetEquals(department.AllowedShiftCodes));
                var permittedBeforePolicyChange = policyChanged && (previousDepartment!.AllowedShiftCodes is null || previousDepartment.AllowedShiftCodes.Contains(a.Code));
                Error(!historical && !permittedBeforePolicyChange && department.AllowedShiftCodes is not null && !department.AllowedShiftCodes.Contains(a.Code), $"{department.Name}: vuorokoodi {a.Code} ei ole sallittu uusille vuoroille.");
                Error(!historical && Workflow.IsAbsent(s, a), $"{s.Employees.First(e => e.Id == a.EmployeeId).Name}: vuoro osuu vahvistettuun poissaoloon.");
                Error(Day(a) < p.Start || Day(a) >= p.Start.AddDays(Math.Clamp(p.Weeks, 1, 12) * 7), $"{p.Name}: vuoro on suunnittelujakson ulkopuolella.");
                valid.Add(a);
            }
            validAssignments[p.Id] = valid;
        }
        if (r.Errors.Count > 0) return r;
        Ids(validAssignments.Values.SelectMany(x => x).Select(a => a.Id), "Kaikkien listojen vuoromerkinnät");
        var all = validAssignments.Values.SelectMany(x => x).Where(a => !Workflow.IsAbsent(s, a)).ToArray();
        foreach (var group in all.GroupBy(a => (a.EmployeeId, Day: Day(a))))
        {
            var shifts = group.ToArray();
            for (var i = 0; i < shifts.Length; i++) for (var j = i + 1; j < shifts.Length; j++) {
                var a = shifts[i]; var b = shifts[j];
                var exception = !a.IsOff && !b.IsOff && a.DepartmentId != b.DepartmentId && a.Start < b.End && b.Start < a.End;
                Error(!exception, $"{s.Employees.First(e => e.Id == a.EmployeeId).Name}, {group.Key.Day:dd.MM.yyyy}: vain yksi vuoro päivässä. Poikkeus on eri osastojen päällekkäinen työvaraus.");
            }
        }
        foreach (var p in s.Plans)
        {
            var assignments = validAssignments[p.Id].Where(a => !Workflow.IsAbsent(s, a)).ToList();
            foreach (var e in s.Employees)
            {
                var mine = assignments.Where(a => a.EmployeeId == e.Id).ToArray();
                var work = WorkHours(mine);
                var credit = s.Absences.Where(a => a.Active && a.EmployeeId == e.Id).SelectMany(a => a.Credits)
                    .Where(c => c.Date >= p.Start && c.Date < p.Start.AddDays(p.Weeks * 7)).GroupBy(c => c.Date).Sum(g => g.Max(c => c.Hours));
                r.Hours.Add(new(p.Id, e.Id, work, credit, work + credit, e.WeeklyHours * p.Weeks, work + credit - e.WeeklyHours * p.Weeks));
                foreach (var a in mine.Where(a => !a.IsOff)) foreach (var b in all.Where(b => !b.IsOff && b.EmployeeId == e.Id && string.CompareOrdinal(a.Id, b.Id) < 0))
                    if (a.Start < b.End && b.Start < a.End && a.DepartmentId != b.DepartmentId)
                        r.Overlaps.Add(new(p.Id, e.Id, a.Id, b.Id, $"{e.Name}: päällekkäiset varaukset eri osastoilla ({a.Start:dd.MM. HH:mm}–{a.End:dd.MM. HH:mm})."));
            }
            for (var date = p.Start; date < p.Start.AddDays(p.Weeks * 7); date = date.AddDays(1))
                foreach (var d in s.Departments) foreach (var code in d.Targets.Select(t => t.Code).Concat(assignments.Where(a => !a.IsOff && a.DepartmentId == d.Id).Select(a => a.Code)).Distinct())
                {
                    var rule = Target(d, code, date);
                    var count = assignments.Where(a => !a.IsOff && a.DepartmentId == d.Id && a.Code == code && Day(a) == date).Select(a => a.EmployeeId).Distinct().Count();
                    if (rule is null) { r.Staffing.Add(new(p.Id, d.Id, date, code, count, 0, "unconfigured")); continue; }
                    var target = rule.Date.HasValue || d.WorkingDays.Contains(IsoDay(date)) ? rule.Target : 0;
                    r.Staffing.Add(new(p.Id, d.Id, date, code, count, target,
                        Level(count, target, s.ThresholdMode, rule.Notice ?? d.Notice ?? s.Notice, rule.Warning ?? d.Warning ?? s.Warning)));
                }
        }
        return r;
    }
}
