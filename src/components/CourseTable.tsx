import { useMemo, useState } from "react";
import {
  Button,
  Chip,
  ConfirmationModal,
  CustomSelect,
  Flex,
  FormatDate,
  FormatNumber,
  IconMenu,
  Item,
  MaterialIcon,
  MultiSelect,
  Pagination,
  SearchInput,
  Table,
  Text,
  View,
  type Key,
  type Selection,
  type SortDescriptor,
} from "@atomicjolt/atomic-elements";
import { TERMS, type Course, type CourseStatus } from "../data";

const STATUS_CHIP: Record<CourseStatus, "success" | "warning" | "default"> = {
  published: "success",
  draft: "warning",
  archived: "default",
};

const STATUSES: { id: CourseStatus; name: string }[] = [
  { id: "published", name: "Published" },
  { id: "draft", name: "Draft" },
  { id: "archived", name: "Archived" },
];

const TERM_OPTIONS = [{ id: "all", name: "All terms" }, ...TERMS];

type SortKey = "code" | "name" | "enrolled" | "avgGrade" | "updatedAt";

function compare(a: Course, b: Course, column: SortKey): number {
  const x = a[column];
  const y = b[column];
  if (typeof x === "string" && typeof y === "string") {
    return x.localeCompare(y, undefined, { numeric: true });
  }
  return Number(x) - Number(y);
}

interface Props {
  courses: Course[];
  isLoading: boolean;
  onArchive: (ids: string[]) => Promise<void>;
  onSetStatus: (id: string, status: CourseStatus) => void;
  onNewAssignment: (courseId: string) => void;
}

export function CourseTable({
  courses,
  isLoading,
  onArchive,
  onSetStatus,
  onNewAssignment,
}: Props) {
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState<Key | null>("all");
  const [statuses, setStatuses] = useState<Selection>(
    new Set<Key>(["published", "draft"]),
  );
  const [sort, setSort] = useState<SortDescriptor>({
    column: "code",
    direction: "ascending",
  });
  const [selected, setSelected] = useState<Selection>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses
      .filter((c) => term === "all" || c.term === term)
      .filter((c) => statuses === "all" || statuses.has(c.status))
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const order = compare(a, b, sort.column as SortKey);
        return sort.direction === "descending" ? -order : order;
      });
  }, [courses, query, term, statuses, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // "all" means every row currently showing (see the Collections guide).
  const selectedIds: string[] =
    selected === "all" ? pageRows.map((c) => c.id) : [...selected].map(String);

  const resetPage =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
    };

  async function archiveSelected() {
    setIsArchiving(true);
    await onArchive(selectedIds);
    setIsArchiving(false);
    setSelected(new Set());
    setConfirmOpen(false);
  }

  return (
    <Flex $direction="column" $gap="4">
      <Flex $gap="3" $align="end" $wrap="wrap">
        <SearchInput
          label="Search courses"
          placeholder="Name, code or instructor"
          value={query}
          onChange={resetPage(setQuery)}
          onClear={() => setQuery("")}
          size="large"
        />
        <CustomSelect
          label="Term"
          items={TERM_OPTIONS}
          selectedKey={term}
          onSelectionChange={resetPage(setTerm)}
        >
          {(t) => <Item id={t.id}>{t.name}</Item>}
        </CustomSelect>
        <MultiSelect
          label="Status"
          items={STATUSES}
          selectedKeys={statuses}
          onSelectionChange={resetPage(setStatuses)}
          selectionPlaceholder="Several statuses"
        >
          {(s) => <Item id={s.id}>{s.name}</Item>}
        </MultiSelect>
        <Flex $flexGrow="1" $justify="end" $gap="2" $align="center">
          {selectedIds.length > 0 && (
            <Text $size="3" $color="text-clr-secondary">
              {selectedIds.length} selected
            </Text>
          )}
          <Button
            variant="error"
            isDisabled={selectedIds.length === 0}
            onPress={() => setConfirmOpen(true)}
          >
            <MaterialIcon icon="archive" />
            Archive
          </Button>
        </Flex>
      </Flex>

      <View>
        <Table
          aria-label="Courses"
          selectionMode="multiple"
          selectedKeys={selected}
          onSelectionChange={setSelected}
          sortDescriptor={sort}
          onSortChange={setSort}
          sortVisibility="always"
          striped="even"
          hasBottom
        >
          <Table.Header>
            <Table.Column id="code" allowsSorting>
              Code
            </Table.Column>
            <Table.Column id="name" isRowHeader allowsSorting>
              Course
            </Table.Column>
            <Table.Column id="term">Term</Table.Column>
            <Table.Column id="enrolled" allowsSorting align="right">
              Enrolled
            </Table.Column>
            <Table.Column id="avgGrade" allowsSorting align="right">
              Avg. grade
            </Table.Column>
            <Table.Column id="status">Status</Table.Column>
            <Table.Column id="updatedAt" allowsSorting>
              Updated
            </Table.Column>
            <Table.Column id="actions" align="center">
              Actions
            </Table.Column>
          </Table.Header>
          <Table.Body
            items={pageRows}
            isLoading={isLoading}
            loadingRows={pageSize}
            renderEmpty={
              <Flex $justify="center" $p="5">
                <Text $size="3">No courses match these filters.</Text>
              </Flex>
            }
          >
            {(course) => (
              <Table.Row id={course.id}>
                <Table.Cell>{course.code}</Table.Cell>
                <Table.Cell>
                  <Flex $direction="column">
                    <Text $size="3" $weight="bold">
                      {course.name}
                    </Text>
                    <Text $size="2" $color="text-clr-secondary">
                      {course.instructor}
                    </Text>
                  </Flex>
                </Table.Cell>
                <Table.Cell>
                  {TERMS.find((t) => t.id === course.term)?.name}
                </Table.Cell>
                <Table.Cell>
                  <FormatNumber value={course.enrolled} />
                </Table.Cell>
                <Table.Cell>
                  <FormatNumber value={course.avgGrade} style="percent" />
                </Table.Cell>
                <Table.Cell>
                  <Chip variant={STATUS_CHIP[course.status]}>
                    {STATUSES.find((s) => s.id === course.status)?.name}
                  </Chip>
                </Table.Cell>
                <Table.Cell>
                  <FormatDate value={course.updatedAt} dateStyle="medium" />
                </Table.Cell>
                <Table.Cell>
                  <IconMenu
                    aria-label={`Actions for ${course.code}`}
                    icon="more_vert"
                    onAction={(key) => {
                      if (key === "assign") onNewAssignment(course.id);
                      else onSetStatus(course.id, key as CourseStatus);
                    }}
                    disabledKeys={[course.status]}
                  >
                    <Item id="assign" textValue="New assignment">
                      <MaterialIcon icon="add_task" />
                      New assignment
                    </Item>
                    <Item id="published" textValue="Publish">
                      <MaterialIcon icon="publish" />
                      Publish
                    </Item>
                    <Item id="draft" textValue="Move to draft">
                      <MaterialIcon icon="edit_note" />
                      Move to draft
                    </Item>
                    <Item id="archived" textValue="Archive">
                      <MaterialIcon icon="archive" />
                      Archive
                    </Item>
                  </IconMenu>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
        <Table.Bottom>
          <Flex
            $align="center"
            $justify="space-between"
            $height="100%"
            $px="var(--table-padding-horz)"
          >
            <Text $size="2" $color="text-clr-secondary">
              {filtered.length} course{filtered.length === 1 ? "" : "s"}
            </Text>
            <Pagination
              page={currentPage}
              onPageChange={setPage}
              totalPages={totalPages}
              pageSize={pageSize}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            >
              <Flex $align="center" $gap="1">
                <Pagination.PrevPage />
                <Pagination.PageList>
                  {(p, state) => (
                    <Pagination.Page
                      page={p}
                      variant={p === state.page ? "primary" : "ghost"}
                    >
                      {p}
                    </Pagination.Page>
                  )}
                </Pagination.PageList>
                <Pagination.NextPage />
                <Pagination.PageSize variant="ghost" size="auto">
                  <Item id={5}>5 per page</Item>
                  <Item id={10}>10 per page</Item>
                  <Item id={25}>25 per page</Item>
                </Pagination.PageSize>
              </Flex>
            </Pagination>
          </Flex>
        </Table.Bottom>
      </View>

      <ConfirmationModal
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Archive ${selectedIds.length} course${selectedIds.length === 1 ? "" : "s"}?`}
        confirmText={isArchiving ? "Archiving…" : "Archive"}
        onConfirm={archiveSelected}
        onReject={() => setConfirmOpen(false)}
        isCentered
      >
        Archived courses are hidden from students. You can publish them again
        later.
      </ConfirmationModal>
    </Flex>
  );
}
