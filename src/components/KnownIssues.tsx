import { useState, type ReactNode } from "react";
import {
  Button,
  Card,
  ConfirmationModal,
  Divider,
  Flex,
  Modal,
  Radio,
  RadioGroup,
  Text,
} from "@atomicjolt/atomic-elements";

/**
 * Reproductions of bugs found in @atomicjolt/atomic-elements 3.14.0 while
 * building this demo. Each card shows the expected and actual behavior and
 * a live example. Two of them only show up as warnings, so open the browser
 * console before trying them.
 */
export function KnownIssues() {
  return (
    <Flex $direction="column" $gap="4" $maxWidth="800px">
      <Text $size="3" $color="text-clr-secondary">
        Bugs found in @atomicjolt/atomic-elements 3.14.0. Open the browser console (dev build) for the
        first two: they only show up as React warnings.
      </Text>
      <ModalOnOpenChangeIssue />
      <ButtonLoadingLabelIssue />
      <RadioGroupOrientationIssue />
    </Flex>
  );
}

function Issue(props: { title: string; expected: string; actual: string; children: ReactNode }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>{props.title}</Card.Title>
      </Card.Header>
      <Card.Panel>
        <Flex $direction="column" $gap="2">
          <Text $size="3">
            <strong>Expected:</strong> {props.expected}
          </Text>
          <Text $size="3">
            <strong>Actual:</strong> {props.actual}
          </Text>
        </Flex>
      </Card.Panel>
      <Divider />
      <Card.Panel>{props.children}</Card.Panel>
    </Card>
  );
}

/** Modal and ConfirmationModal pass onOpenChange through to a DOM element. */
function ModalOnOpenChangeIssue() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Issue
      title="Modal and ConfirmationModal leak onOpenChange to the DOM"
      expected="A controlled modal (isOpen + onOpenChange, as in the Modal docs' Controlled story) opens without warnings."
      actual={
        'React logs "Unknown event handler property `onOpenChange`" when the modal opens: the prop is ' +
        "spread onto a DOM element. Removing onOpenChange makes the warning go away. React logs it " +
        "only once per page load, so reload the page before trying the other modal."
      }
    >
      <Flex $gap="3">
        <Button variant="secondary" onPress={() => setModalOpen(true)}>
          Open Modal
        </Button>
        <Button variant="secondary" onPress={() => setConfirmOpen(true)}>
          Open ConfirmationModal
        </Button>
      </Flex>

      <Modal isOpen={modalOpen} onOpenChange={setModalOpen}>
        <Modal.Header>
          <Modal.Title>Controlled Modal</Modal.Title>
        </Modal.Header>
        <Modal.Body>Check the console for the onOpenChange warning.</Modal.Body>
        <Modal.Footer>
          <Button onPress={() => setModalOpen(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      <ConfirmationModal
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Controlled ConfirmationModal"
        confirmText="OK"
        onConfirm={() => setConfirmOpen(false)}
        onReject={() => setConfirmOpen(false)}
      >
        Check the console for the onOpenChange warning.
      </ConfirmationModal>
    </Issue>
  );
}

/** Button isLoading warns about a missing label even with loadingLabel set. */
function ButtonLoadingLabelIssue() {
  const [isLoading, setIsLoading] = useState(false);

  function start() {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 3000);
  }

  return (
    <Issue
      title="Loading Button warns about a missing label"
      expected="With loadingLabel set, a loading Button has an accessible label and logs nothing."
      actual={
        'Switching to isLoading logs several React Aria "If you do not provide a visible label, you ' +
        'must specify an aria-label or aria-labelledby attribute" warnings, even though loadingLabel is set.'
      }
    >
      <Flex $gap="3" $align="center">
        <Button isLoading={isLoading} loadingLabel="Saving" onPress={start}>
          Save (loads for 3 seconds)
        </Button>
        <Text $size="3" $color="text-clr-secondary">
          Press it, then check the console.
        </Text>
      </Flex>
    </Issue>
  );
}

/** RadioGroup ignores orientation="horizontal". */
function RadioGroupOrientationIssue() {
  return (
    <Issue
      title='RadioGroup ignores orientation="horizontal"'
      expected='With orientation="horizontal", the radios sit side by side in a row.'
      actual="The radios stack in a column, the same as the vertical group below it."
    >
      <Flex $direction="column" $gap="4">
        <RadioGroup label='orientation="horizontal"' orientation="horizontal" defaultValue="online">
          <Radio value="online">Online upload</Radio>
          <Radio value="paper">On paper</Radio>
          <Radio value="none">No submission</Radio>
        </RadioGroup>
        <RadioGroup label='orientation="vertical" (for comparison)' orientation="vertical" defaultValue="online">
          <Radio value="online">Online upload</Radio>
          <Radio value="paper">On paper</Radio>
          <Radio value="none">No submission</Radio>
        </RadioGroup>
      </Flex>
    </Issue>
  );
}
