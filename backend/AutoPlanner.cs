namespace ShiftPlanner;

public sealed class Rotation
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public List<string> Codes { get; set; } = [];
}
public sealed class AutoPlanInput
{
    public Workspace Workspace { get; set; } = new();
    public string PlanId { get; set; } = "";
    public bool ReplaceExisting { get; set; }
}
public sealed record WishOutcome(string RequestId, string EmployeeId, string Kind, List<DateOnly> Fulfilled, List<DateOnly> Unfulfilled, string Reason);
public sealed record RotationDeviation(string EmployeeId, DateOnly Date, string Expected, string Actual, string DepartmentId);
public sealed record WeeklyExcess(string EmployeeId, DateOnly Week, decimal Hours, decimal Target);
public sealed class AutoPlanResult
{
    public Plan Plan { get; set; } = new();
    public Report Report { get; set; } = new();
    public int Added { get; set; }
    public int Removed { get; set; }
    public List<string> Messages { get; set; } = [];
    public List<WishOutcome> Wishes { get; set; } = [];
    public List<RotationDeviation> Deviations { get; set; } = [];
    public List<WeeklyExcess> WeeklyExcesses { get; set; } = [];
}

public static class AutoPlanner
{
    public static IEnumerable<string> ValidateRotations(Workspace s)
    {
        if (s.Rotations is null || s.Rotations.Any(x => x is null || x.Codes is null)) {
            yield return "Vuorokiertojen tiedot puuttuvat."; yield break;
        }
        if (s.Rotations.Any(x => string.IsNullOrWhiteSpace(x.Id)) || s.Rotations.Select(x => x.Id).Distinct().Count() != s.Rotations.Count)
            yield return "Vuorokiertojen tunnisteiden pitää olla yksilöllisiä.";
        foreach (var rotation in s.Rotations) {
            if (string.IsNullOrWhiteSpace(rotation.Name) || rotation.Codes.Count is < 1 or > 52 || rotation.Codes.Any(c => !s.ShiftTypes.Any(t => t.Code == c && !t.IsOff)))
                yield return "Vuorokierto tarvitsee nimen ja 1–52 käytössä olevaa työvuorokoodia.";
        }
        foreach (var department in s.Departments)
            if (department.RotationId != "" && !s.Rotations.Any(r => r.Id == department.RotationId)) yield return $"{department.Name}: vuorokiertoa ei löydy.";
        foreach (var employee in s.Employees) {
            var rotation = EmployeeRotation(s, employee);
            if (rotation is null) continue;
            if (employee.RotationStart is not { } date || date.Year < 2000 || date.Year > 2099 || date.DayOfWeek != DayOfWeek.Monday
                || employee.RotationOffset < 0 || employee.RotationOffset >= rotation.Codes.Count)
                yield return $"{employee.Name}: valitse vuorokierron aloitusmaanantai ja aloitusvaihe.";
        }
    }
    static Rotation? EmployeeRotation(Workspace s, Employee e) => s.Rotations.FirstOrDefault(r => r.Id == s.Departments.FirstOrDefault(d => d.Id == e.HomeDepartmentId)?.RotationId);
    public static DateOnly Monday(DateOnly d) => d.AddDays(1 - Planner.IsoDay(d));
    public static string Expected(Workspace s, Employee e, DateOnly date)
    {
        var rotation = EmployeeRotation(s, e);
        if (rotation is null || e.RotationStart is null || rotation.Codes.Count == 0) return "";
        var weeks = (Monday(date).DayNumber - e.RotationStart.Value.DayNumber) / 7;
        var index = ((weeks + e.RotationOffset) % rotation.Codes.Count + rotation.Codes.Count) % rotation.Codes.Count;
        return rotation.Codes[index];
    }
    static bool Fixed(ShiftType t) => !t.IsOff && !string.IsNullOrEmpty(t.Start) && !string.IsNullOrEmpty(t.End);
    static bool Permitted(Department d, string code) => d.AllowedShiftCodes is null || d.AllowedShiftCodes.Contains(code);
    static bool Relevant(WorkRequest r, Plan p) => r.Status == "pending" && r.Kind is "shift" or "off" or "leave"
        && (r.PlanId == "" || r.PlanId == p.Id) && r.StartDate < p.Start.AddDays(p.Weeks * 7) && r.EndDate >= p.Start;
    static bool Matches(Workspace s, WorkRequest r, Assignment a, DateOnly date)
    {
        if (a.IsOff || Workflow.IsAbsent(s, a) || Planner.Day(a) != date || a.EmployeeId != r.EmployeeId) return false;
        try {
            var desired = Workflow.MakeAssignment(s, r, date);
            return a.Code == desired.Code && (r.DepartmentId == "" || a.DepartmentId == desired.DepartmentId) && a.Start == desired.Start && a.End == desired.End;
        } catch (InvalidOperationException) { return false; }
    }
    static bool OffWish(WorkRequest r, Assignment a) => r.EmployeeId == a.EmployeeId && Enumerable.Range(0, r.EndDate.DayNumber - r.StartDate.DayNumber + 1)
        .Any(i => Workflow.Blocks(new Absence { EmployeeId = r.EmployeeId, Kind = "off", StartDate = r.StartDate.AddDays(i), EndDate = r.StartDate.AddDays(i) }, a));

    public static AutoPlanResult Generate(Workspace source, string planId, bool replace, Workspace persisted)
    {
        var s = Workflow.Copy(source);
        Workflow.Normalize(s);
        var validation = Planner.Evaluate(s, persisted);
        if (validation.Errors.Count > 0) throw new InvalidOperationException(string.Join(" ", validation.Errors));
        var plan = s.Plans.FirstOrDefault(p => p.Id == planId) ?? throw new InvalidOperationException("Valitse vuorolista.");
        var result = new AutoPlanResult { Plan = plan };
        var end = plan.Start.AddDays(plan.Weeks * 7);
        var requests = s.Requests.Where(r => Relevant(r, plan)).ToArray();
        // A rebuild must retain absence history and already approved decisions.
        bool Protected(Assignment a) => Workflow.IsAbsent(s, a) || s.Requests.Any(r => r.Status is "pending" or "awaitingEmployee" && (r.AssignmentId == a.Id || r.Kind == "swap" && r.OtherAssignmentId == a.Id)
            || r.Status == "approved" && (
            r.Kind == "swap" && (r.AssignmentId == a.Id || r.OtherAssignmentId == a.Id)
            || r.Kind == "shift" && r.EmployeeId == a.EmployeeId && r.AppliedDates.Contains(Planner.Day(a))));
        var before = plan.Assignments.Count;
        if (replace) plan.Assignments.RemoveAll(a => !Protected(a));
        result.Removed = before - plan.Assignments.Count;
        var baseline = Workflow.Copy(s);
        // Approved future wishes are applied before filling the remaining cells.
        Workflow.ApplyFutureWishes(s);
        if (s.Plans.Where(p => p.Id != plan.Id).Any(p => p.Start < end && p.Start.AddDays(p.Weeks * 7) > plan.Start))
            result.Messages.Add("Ajanjaksolla on myös muita listoja. Niiden varaukset huomioidaan työntekijöiden käytettävyydessä.");
        foreach (var t in s.ShiftTypes.Where(t => !t.IsOff && !Fixed(t))) result.Messages.Add($"{t.Code}: ei oletuskellonaikoja; automatiikka ei lisää tätä koodia.");
        foreach (var d in s.Departments.Where(d => d.RotationId == "")) result.Messages.Add($"{d.Name}: vuorokiertoa ei ole valittu; vuorot täytetään henkilöstötavoitteiden mukaan.");

        for (var date = plan.Start; date < end; date = date.AddDays(1)) {
            var all = s.Plans.SelectMany(p => p.Assignments).ToArray();
            var available = s.Employees.Where(e => !all.Any(a => a.EmployeeId == e.Id && Planner.Day(a) == date)).ToArray();
            var slots = new List<(Department Department, ShiftType Type, int Need)>();
            foreach (var d in s.Departments) foreach (var t in s.ShiftTypes.Where(t => Fixed(t) && Permitted(d, t.Code))) {
                var rule = Planner.Target(d, t.Code, date);
                var target = rule is not null && (rule.Date.HasValue || d.WorkingDays.Contains(Planner.IsoDay(date))) ? rule.Target : 0;
                var actual = plan.Assignments.Where(a => !a.IsOff && !Workflow.IsAbsent(s, a) && a.DepartmentId == d.Id && a.Code == t.Code && Planner.Day(a) == date).Select(a => a.EmployeeId).Distinct().Count();
                if (target > actual) slots.Add((d, t, Math.Min(target - actual, available.Length)));
            }
            if (available.Length == 0 || slots.Count == 0) continue;
            var graph = new Matching(available.Length, slots.Select(x => x.Need).ToArray());
            var options = new Dictionary<(int, int), Assignment>();
            for (var i = 0; i < available.Length; i++) {
                var e = available[i];
                var expected = Expected(s, e, date);
                var mine = all.Where(a => a.EmployeeId == e.Id && !a.IsOff && !Workflow.IsAbsent(s, a)).ToArray();
                var monday = Monday(date);
                var weekHours = Planner.WorkHours(mine.Where(a => Planner.Day(a) >= monday && Planner.Day(a) < monday.AddDays(7)));
                for (var j = 0; j < slots.Count; j++) {
                    var slot = slots[j];
                    var a = Workflow.MakeAssignment(s, new WorkRequest { EmployeeId = e.Id, Code = slot.Type.Code, DepartmentId = slot.Department.Id }, date);
                    if (Workflow.IsAbsent(s, a) || mine.Any(b => a.Start < b.End && b.Start < a.End)) continue;
                    var employeeWishes = requests.Where(r => r.EmployeeId == e.Id).ToArray();
                    var cost = employeeWishes.Where(r => r.Kind is "off" or "leave").Count(r => OffWish(r, a)) * 100000L;
                    cost -= employeeWishes.Where(r => r.Kind == "shift" && r.StartDate <= date && r.EndDate >= date).Count(r => Matches(s, r, a, date)) * 10000L;
                    if (expected != "" && expected != a.Code) cost += 1000;
                    if (e.HomeDepartmentId != slot.Department.Id) cost += 100;
                    cost += (long)Math.Min(500, weekHours / Math.Max(1, e.WeeklyHours) * 50);
                    graph.Add(i, j, cost);
                    options[(i, j)] = a;
                }
            }
            foreach (var (employee, slot) in graph.Solve()) plan.Assignments.Add(options[(employee, slot)]);
        }
        var baselineIds = baseline.Plans.SelectMany(p => p.Assignments).Select(a => a.Id).ToHashSet();
        result.Added = plan.Assignments.Count(a => !baselineIds.Contains(a.Id));
        result.Report = Planner.Evaluate(s, persisted);
        if (result.Report.Errors.Count > 0) throw new InvalidOperationException(string.Join(" ", result.Report.Errors));
        foreach (var a in plan.Assignments.Where(a => !a.IsOff && !Workflow.IsAbsent(s, a))) {
            var expected = Expected(s, s.Employees.First(e => e.Id == a.EmployeeId), Planner.Day(a));
            if (expected != "" && expected != a.Code) result.Deviations.Add(new(a.EmployeeId, Planner.Day(a), expected, a.Code, a.DepartmentId));
        }
        foreach (var r in requests) {
            var yes = new List<DateOnly>(); var no = new List<DateOnly>();
            for (var date = r.StartDate < plan.Start ? plan.Start : r.StartDate; date <= r.EndDate && date < end; date = date.AddDays(1)) {
                var mine = s.Plans.SelectMany(p => p.Assignments).Where(a => a.EmployeeId == r.EmployeeId && !a.IsOff && !Workflow.IsAbsent(s, a));
                var ok = r.Kind == "shift" ? plan.Assignments.Any(a => Matches(s, r, a, date))
                    : !mine.Any(a => Workflow.Blocks(new Absence { EmployeeId = r.EmployeeId, Kind = "off", StartDate = date, EndDate = date }, a));
                (ok ? yes : no).Add(date);
            }
            result.Wishes.Add(new(r.Id, r.EmployeeId, r.Kind, yes, no, no.Count == 0 ? "Toteutuu ehdotuksessa. Odottaa suunnittelijan vahvistusta."
                : r.Kind == "shift" ? "Toivottua vuoroa ei voitu sijoittaa henkilöstötavoitteiden, aiempien varausten, sallittujen koodien tai poissaolojen puitteissa. Tarkista myös oletuskellonajat ja ristiriitaiset toiveet."
                : "Vapaatoiveen ajalle jäi työvuoro henkilöstötarpeen tai säilytettävän varauksen vuoksi."));
        }
        foreach (var e in s.Employees) for (var week = Monday(plan.Start); week < end; week = week.AddDays(7)) {
            var work = Planner.WorkHours(s.Plans.SelectMany(p => p.Assignments).Where(a => a.EmployeeId == e.Id && !Workflow.IsAbsent(s, a) && Planner.Day(a) >= week && Planner.Day(a) < week.AddDays(7)));
            var credit = s.Absences.Where(a => a.Active && a.EmployeeId == e.Id).SelectMany(a => a.Credits).Where(c => c.Date >= week && c.Date < week.AddDays(7)).GroupBy(c => c.Date).Sum(g => g.Max(c => c.Hours));
            if (work + credit > e.WeeklyHours) result.WeeklyExcesses.Add(new(e.Id, week, work + credit, e.WeeklyHours));
        }
        if (result.Added == 0) result.Messages.Add("Uusia vuoroja ei syntynyt. Tarkista henkilöstötavoitteet, työpäivät, aiemmat vuorot ja työntekijöiden käytettävyys.");
        return result;
    }

    // Minimum-cost maximum matching for one day. Residual edges allow an earlier
    // choice to move to another slot rather than stranding a suitable employee.
    sealed class Matching
    {
        sealed class Edge(int to, int capacity, long cost, int reverse)
        { public int To = to; public int Capacity = capacity; public long Cost = cost; public int Reverse = reverse; }
        readonly List<Edge>[] edges;
        readonly int employees, sink;
        readonly List<(int Employee, int Slot, Edge Edge)> choices = [];
        void Link(int from, int to, int capacity, long cost) {
            var a = new Edge(to, capacity, cost, edges[to].Count); var b = new Edge(from, 0, -cost, edges[from].Count);
            edges[from].Add(a); edges[to].Add(b);
        }
        public Matching(int count, int[] needs) {
            employees = count; sink = 1 + count + needs.Length;
            edges = Enumerable.Range(0, sink + 1).Select(_ => new List<Edge>()).ToArray();
            for (var i = 0; i < count; i++) Link(0, i + 1, 1, 0);
            for (var j = 0; j < needs.Length; j++) Link(1 + count + j, sink, needs[j], 0);
        }
        public void Add(int employee, int slot, long cost) {
            var from = employee + 1; Link(from, 1 + employees + slot, 1, cost); choices.Add((employee, slot, edges[from][^1]));
        }
        public IEnumerable<(int Employee, int Slot)> Solve() {
            while (true) {
                var distance = Enumerable.Repeat(long.MaxValue, edges.Length).ToArray(); distance[0] = 0;
                var parent = new (int Node, int Edge)[edges.Length];
                var queue = new Queue<int>(); var queued = new bool[edges.Length]; queue.Enqueue(0); queued[0] = true;
                while (queue.TryDequeue(out var from)) {
                    queued[from] = false;
                    for (var i = 0; i < edges[from].Count; i++) {
                        var edge = edges[from][i];
                        if (edge.Capacity == 0 || distance[edge.To] <= distance[from] + edge.Cost) continue;
                        distance[edge.To] = distance[from] + edge.Cost; parent[edge.To] = (from, i);
                        if (!queued[edge.To]) { queue.Enqueue(edge.To); queued[edge.To] = true; }
                    }
                }
                if (distance[sink] == long.MaxValue) break;
                for (var node = sink; node != 0;) {
                    var (from, index) = parent[node]; var edge = edges[from][index];
                    edge.Capacity--; edges[node][edge.Reverse].Capacity++; node = from;
                }
            }
            return choices.Where(c => c.Edge.Capacity == 0).Select(c => (c.Employee, c.Slot));
        }
    }
}
