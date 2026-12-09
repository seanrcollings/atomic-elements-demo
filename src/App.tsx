import { useEffect, useState } from "react";
import {
  ActionBanner,
  Button,
  Flex,
  Heading,
  IconButton,
  MaterialIcon,
  Navbar,
  Tabs,
  Text,
  ToolTip,
  ToolTipTrigger,
  View,
  useColorScheme,
  type Key,
} from "@atomicjolt/atomic-elements";
import { api, type Assignment, type Course, type CourseStatus } from "./data";
import { AssignmentFormModal } from "./components/AssignmentFormModal";
import { AssignmentList } from "./components/AssignmentList";
import { CourseTable } from "./components/CourseTable";
import { KnownIssues } from "./components/KnownIssues";
import { NotificationsProvider, useNotify } from "./components/Notifications";
import { SettingsPanel } from "./components/SettingsPanel";
import { StatCards } from "./components/StatCards";

export function App() {
  return (
    <NotificationsProvider>
      <Dashboard />
    </NotificationsProvider>
  );
}

function ColorSchemeToggle() {
  const { resolvedColorScheme, setColorScheme } = useColorScheme();
  const next = resolvedColorScheme === "dark" ? "light" : "dark";
  return (
    <ToolTipTrigger>
      <IconButton
        icon={next === "dark" ? "dark_mode" : "light_mode"}
        variant="ghost"
        aria-label={`Switch to ${next} mode`}
        onPress={() => setColorScheme(next)}
      />
      <ToolTip placement="bottom">Switch to {next} mode</ToolTip>
    </ToolTipTrigger>
  );
}

type FormState = { open: false } | { open: true; assignment?: Assignment; courseId?: string };

function Dashboard() {
  const notify = useNotify();
  const [tab, setTab] = useState<Key>("courses");

  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [assignments, setAssignments] = useState<Assignment[] | null>(null);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [form, setForm] = useState<FormState>({ open: false });
  const [showDraftBanner, setShowDraftBanner] = useState(true);

  useEffect(() => {
    api.listCourses().then((c) => {
      setCourses(c);
      setCoursesLoading(false);
    });
    api.listAssignments().then((a) => {
      setAssignments(a);
      setAssignmentsLoading(false);
    });
  }, []);

  const draftCount = courses.filter((c) => c.status === "draft").length;

  async function archive(ids: string[]) {
    setCourses(await api.archiveCourses(ids));
    notify(`Archived ${ids.length} course${ids.length === 1 ? "" : "s"}`, "success");
  }

  async function setStatus(id: string, status: CourseStatus) {
    setCourses(await api.setCourseStatus(id, status));
    const course = courses.find((c) => c.id === id);
    notify(`${course?.code ?? "Course"} is now ${status}`, "success");
  }

  async function deleteAssignment(a: Assignment) {
    await api.deleteAssignment(a.id);
    setAssignments((all) => all?.filter((x) => x.id !== a.id) ?? null);
    notify(`Deleted “${a.title}”`, "info");
  }

  function handleSaved(saved: Assignment, isNew: boolean) {
    setAssignments((all) =>
      isNew ? [saved, ...(all ?? [])] : (all ?? []).map((a) => (a.id === saved.id ? saved : a)),
    );
    notify(isNew ? `Created “${saved.title}”` : `Saved “${saved.title}”`, "success");
    setTab("assignments");
  }

  return (
    <View $minHeight="100vh">
      <Navbar $px="5" className="app-navbar">
        <Navbar.Section side="left">
          <MaterialIcon icon="school" size="large" />
          <Flex $direction="column" $gap="1">
            <Navbar.Subtitle as="h2">Northwind University</Navbar.Subtitle>
            <Navbar.Title>Course Dashboard</Navbar.Title>
          </Flex>
        </Navbar.Section>
        <Navbar.Section side="right">
          <Button onPress={() => setForm({ open: true })}>
            <MaterialIcon icon="add" />
            New assignment
          </Button>
          <ColorSchemeToggle />
        </Navbar.Section>
      </Navbar>

      <Flex as="div" $direction="column" $gap="5" $p="5" $maxWidth="1280px" $mx="auto">
        {showDraftBanner && draftCount > 0 && (
          <ActionBanner
            variant="warning"
            icon="edit_note"
            buttonText="Review drafts"
            onPress={() => {
              setTab("courses");
              setShowDraftBanner(false);
            }}
          >
            {draftCount} course{draftCount === 1 ? " is" : "s are"} still in draft and hidden from students.
          </ActionBanner>
        )}

        <StatCards courses={courses} />

        <Tabs selectedKey={tab} onSelectionChange={(key) => key !== null && setTab(key)}>
          <Tabs.List>
            <Tabs.Tab id="courses">Courses</Tabs.Tab>
            <Tabs.Tab id="assignments">Assignments</Tabs.Tab>
            <Tabs.Tab id="settings">Settings</Tabs.Tab>
            <Tabs.Tab id="known-issues">Known issues</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel id="courses">
            <View $pt="4">
              <CourseTable
                courses={courses}
                isLoading={coursesLoading}
                onArchive={archive}
                onSetStatus={setStatus}
                onNewAssignment={(courseId) => setForm({ open: true, courseId })}
              />
            </View>
          </Tabs.Panel>
          <Tabs.Panel id="assignments">
            <Flex $direction="column" $gap="4" $pt="4">
              <Flex $justify="space-between" $align="center">
                <Heading as="h2" $size="5">
                  Upcoming assignments
                </Heading>
                <Text $size="3" $color="text-clr-secondary">
                  {assignments?.length ?? 0} total
                </Text>
              </Flex>
              <AssignmentList
                assignments={assignments}
                courses={courses}
                isLoading={assignmentsLoading}
                onEdit={(assignment) => setForm({ open: true, assignment })}
                onDelete={deleteAssignment}
              />
            </Flex>
          </Tabs.Panel>
          <Tabs.Panel id="settings">
            <View $pt="4">
              <SettingsPanel />
            </View>
          </Tabs.Panel>
          <Tabs.Panel id="known-issues">
            <View $pt="4">
              <KnownIssues />
            </View>
          </Tabs.Panel>
        </Tabs>
      </Flex>

      <AssignmentFormModal
        isOpen={form.open}
        onOpenChange={(open) => !open && setForm({ open: false })}
        courses={courses}
        assignment={form.open ? form.assignment : undefined}
        defaultCourseId={form.open ? form.courseId : undefined}
        onSaved={handleSaved}
      />
    </View>
  );
}
