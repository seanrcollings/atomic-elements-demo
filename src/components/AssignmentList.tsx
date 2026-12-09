import { useState } from "react";
import {
  Card,
  Chip,
  ConfirmationModal,
  Disclosure,
  Flex,
  FormatDate,
  Grid,
  IconButton,
  LoadingStatus,
  MaterialIcon,
  ProgressCircle,
  Text,
  ToolTip,
  ToolTipTrigger,
} from "@atomicjolt/atomic-elements";
import type { Assignment, Course } from "../data";

const SUBMISSION_LABEL = { online: "Online upload", paper: "On paper", none: "No submission" } as const;

interface Props {
  assignments: Assignment[] | null;
  courses: Course[];
  isLoading: boolean;
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => Promise<void>;
}

export function AssignmentList({ assignments, courses, isLoading, onEdit, onDelete }: Props) {
  const [toDelete, setToDelete] = useState<Assignment | null>(null);

  return (
    <>
      <LoadingStatus isLoading={isLoading} loadingMessage="Loading assignments…" data={assignments}>
        {(data) => {
          const list = data as Assignment[];
          if (list.length === 0) {
            return <Text $size="3">No assignments yet. Create one with “New assignment”.</Text>;
          }
          return (
            <Grid $columns="repeat(auto-fill, minmax(320px, 1fr))" $gap="4">
              {list.map((a) => {
                const course = courses.find((c) => c.id === a.courseId);
                const due = new Date(`${a.dueDate}T23:59:00`);
                return (
                  <Card key={a.id}>
                    <Card.Header $justify="space-between">
                      <Card.Title>{a.title}</Card.Title>
                      <Flex $gap="1">
                        <ToolTipTrigger>
                          <IconButton icon="edit" variant="ghost" aria-label="Edit" onPress={() => onEdit(a)} />
                          <ToolTip>Edit assignment</ToolTip>
                        </ToolTipTrigger>
                        <ToolTipTrigger>
                          <IconButton icon="delete" variant="ghost" aria-label="Delete" onPress={() => setToDelete(a)} />
                          <ToolTip>Delete assignment</ToolTip>
                        </ToolTipTrigger>
                      </Flex>
                    </Card.Header>
                    <Card.Panel>
                      <Flex $direction="column" $gap="3">
                        <Flex $gap="2" $wrap="wrap">
                          <Chip>{course?.code ?? "Unknown course"}</Chip>
                          <Chip variant={a.published ? "success" : "warning"}>
                            {a.published ? "Published" : "Unpublished"}
                          </Chip>
                          {a.allowLate && <Chip>Late OK</Chip>}
                        </Flex>
                        <Flex $justify="space-between" $align="center" $gap="3">
                          <Flex $direction="column" $gap="1">
                            <Flex $gap="1" $align="center">
                              <MaterialIcon icon="event" size="small" />
                              <Text $size="3">
                                Due <FormatDate value={due} dateStyle="medium" timeStyle="short" />
                              </Text>
                            </Flex>
                            <Flex $gap="1" $align="center">
                              <MaterialIcon icon="assignment" size="small" />
                              <Text $size="3">
                                {a.points} pts · {SUBMISSION_LABEL[a.submissionType]}
                              </Text>
                            </Flex>
                          </Flex>
                          {course && (
                            <ProgressCircle
                              aria-label="Submissions received"
                              value={a.submitted}
                              maxValue={course.enrolled}
                              showValueLabel
                            />
                          )}
                        </Flex>
                        {a.description && (
                          <Disclosure>
                            <Disclosure.Trigger>Instructions</Disclosure.Trigger>
                            <Disclosure.Panel>
                              <Text as="p" $size="3">
                                {a.description}
                              </Text>
                            </Disclosure.Panel>
                          </Disclosure>
                        )}
                      </Flex>
                    </Card.Panel>
                  </Card>
                );
              })}
            </Grid>
          );
        }}
      </LoadingStatus>

      <ConfirmationModal
        isOpen={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete assignment?"
        confirmText="Delete"
        onConfirm={async () => {
          if (toDelete) await onDelete(toDelete);
          setToDelete(null);
        }}
        onReject={() => setToDelete(null)}
        isCentered
      >
        “{toDelete?.title}” and its {toDelete?.submitted ?? 0} submissions will be deleted. This can't be undone.
      </ConfirmationModal>
    </>
  );
}
