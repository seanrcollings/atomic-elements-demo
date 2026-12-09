import { useState, type FormEvent } from "react";
import {
  Button,
  CheckBox,
  CustomSelect,
  DatePicker,
  ErrorBanner,
  Flex,
  Grid,
  IconButton,
  Item,
  Modal,
  NumberInput,
  Radio,
  RadioGroup,
  TextAreaInput,
  TextInput,
  ToggleSwitch,
  type Key,
} from "@atomicjolt/atomic-elements";
import { getLocalTimeZone, parseDate, today, type CalendarDate } from "@internationalized/date";
import { api, type Assignment, type Course, type SubmissionType } from "../data";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  courses: Course[];
  /** Assignment to edit; omit to create a new one. */
  assignment?: Assignment;
  /** Course to preselect when creating. */
  defaultCourseId?: string;
  onSaved: (assignment: Assignment, isNew: boolean) => void;
}

export function AssignmentFormModal(props: Props) {
  // Remount the form each time it opens so it starts from fresh state.
  return (
    <Modal isOpen={props.isOpen} onOpenChange={props.onOpenChange} $width="640px">
      {props.isOpen && <AssignmentForm {...props} />}
    </Modal>
  );
}

function AssignmentForm({ onOpenChange, courses, assignment, defaultCourseId, onSaved }: Props) {
  const minDate = today(getLocalTimeZone());

  const [title, setTitle] = useState(assignment?.title ?? "");
  const [description, setDescription] = useState(assignment?.description ?? "");
  const [courseId, setCourseId] = useState<Key | null>(assignment?.courseId ?? defaultCourseId ?? null);
  const [points, setPoints] = useState<number>(assignment?.points ?? 100);
  const [dueDate, setDueDate] = useState<CalendarDate | null>(
    assignment ? parseDate(assignment.dueDate) : minDate.add({ weeks: 1 }),
  );
  const [submissionType, setSubmissionType] = useState<SubmissionType>(assignment?.submissionType ?? "online");
  const [published, setPublished] = useState(assignment?.published ?? false);
  const [allowLate, setAllowLate] = useState(assignment?.allowLate ?? true);

  const [submitted, setSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const errors = {
    title: !title.trim() ? "Give the assignment a title" : title.length > 80 ? "Keep the title under 80 characters" : null,
    courseId: !courseId ? "Choose a course" : null,
    points: Number.isNaN(points) ? "Enter the points possible" : points < 1 || points > 1000 ? "Points must be between 1 and 1000" : null,
    dueDate: !dueDate ? "Choose a due date" : dueDate.compare(minDate) < 0 ? "The due date can't be in the past" : null,
  };
  const isValid = Object.values(errors).every((e) => e === null);
  // Only show errors after the first submit attempt.
  const show = (field: keyof typeof errors) => submitted && errors[field] !== null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (!isValid || !dueDate || !courseId) return;

    setIsSaving(true);
    try {
      const saved = await api.saveAssignment({
        id: assignment?.id,
        courseId: String(courseId),
        title: title.trim(),
        description,
        points,
        dueDate: dueDate.toString(),
        submissionType,
        published,
        allowLate,
      });
      onSaved(saved, !assignment);
      onOpenChange(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSaving(false);
    }
  }

  const close = () => onOpenChange(false);

  return (
    <>
      <Modal.Header>
        <Modal.Title>{assignment ? "Edit assignment" : "New assignment"}</Modal.Title>
        <IconButton icon="close" variant="ghost" aria-label="Close" onPress={close} />
      </Modal.Header>
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Body>
          <Flex $direction="column" $gap="4">
            {serverError && <ErrorBanner onDismiss={() => setServerError(null)}>{serverError}</ErrorBanner>}
            <TextInput
              label="Title"
              message='Tip: a title of "error" simulates a server failure'
              value={title}
              onChange={setTitle}
              isRequired
              isInvalid={show("title")}
              error={errors.title}
              size="full"
              autoFocus
            />
            <TextAreaInput
              label="Instructions"
              value={description}
              onChange={setDescription}
              rows={3}
              resize="vertical"
              size="full"
            />
            <Grid $columns="3" $gap="4">
              <CustomSelect
                label="Course"
                placeholder="Choose a course"
                items={courses.filter((c) => c.status !== "archived")}
                selectedKey={courseId}
                onSelectionChange={setCourseId}
                isRequired
                isInvalid={show("courseId")}
                error={errors.courseId}
                size="full"
              >
                {(course) => (
                  <Item id={course.id} textValue={course.code}>
                    {course.code}
                  </Item>
                )}
              </CustomSelect>
              <NumberInput
                label="Points"
                value={points}
                onChange={setPoints}
                minValue={0}
                step={5}
                isRequired
                isInvalid={show("points")}
                error={errors.points}
                size="full"
              />
              <DatePicker
                label="Due date"
                value={dueDate}
                onChange={setDueDate}
                minValue={minDate}
                granularity="day"
                isRequired
                isInvalid={show("dueDate")}
                error={errors.dueDate}
                size="full"
              />
            </Grid>
            <RadioGroup
              label="Submission type"
              value={submissionType}
              onChange={(v) => setSubmissionType(v as SubmissionType)}
              orientation="horizontal"
            >
              <Radio value="online">Online upload</Radio>
              <Radio value="paper">On paper</Radio>
              <Radio value="none">No submission</Radio>
            </RadioGroup>
            <ToggleSwitch isSelected={allowLate} onChange={setAllowLate}>
              Accept late submissions
            </ToggleSwitch>
            <CheckBox
              isSelected={published}
              onChange={setPublished}
              message="Students see published assignments right away"
            >
              Publish now
            </CheckBox>
          </Flex>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onPress={close} isDisabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving} isDisabled={isSaving} loadingLabel="Saving">
            {assignment ? "Save changes" : "Create assignment"}
          </Button>
        </Modal.Footer>
      </form>
    </>
  );
}
