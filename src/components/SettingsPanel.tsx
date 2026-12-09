import { useState } from "react";
import {
  Button,
  Card,
  Divider,
  Flex,
  Radio,
  RadioGroup,
  Text,
  ToggleSwitch,
  useColorScheme,
} from "@atomicjolt/atomic-elements";
import { useNotify } from "./Notifications";

export function SettingsPanel() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const notify = useNotify();
  const [emailDigest, setEmailDigest] = useState(true);
  const [gradeAlerts, setGradeAlerts] = useState(false);

  return (
    <Flex $direction="column" $gap="4" $maxWidth="640px">
      <Card>
        <Card.Header>
          <Card.Title>Appearance</Card.Title>
        </Card.Header>
        <Card.Panel>
          <RadioGroup
            label="Color scheme"
            message="Saved in this browser"
            value={colorScheme}
            onChange={setColorScheme}
          >
            <Radio value="light">Light</Radio>
            <Radio value="dark">Dark</Radio>
            <Radio value="system">Match my operating system</Radio>
          </RadioGroup>
        </Card.Panel>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>Notifications</Card.Title>
        </Card.Header>
        <Card.Panel>
          <Flex $direction="column" $gap="3">
            <ToggleSwitch isSelected={emailDigest} onChange={setEmailDigest}>
              Weekly email digest
            </ToggleSwitch>
            <ToggleSwitch isSelected={gradeAlerts} onChange={setGradeAlerts}>
              Alert me when a course average drops below 70%
            </ToggleSwitch>
          </Flex>
        </Card.Panel>
        <Divider />
        <Card.Footer>
          <Button variant="secondary" onPress={() => notify("This is what a notification looks like.", "info")}>
            Send a test notification
          </Button>
          <Button onPress={() => notify("Notification preferences saved", "success")}>Save</Button>
        </Card.Footer>
      </Card>

      <Text $size="2" $color="text-clr-secondary">
        All data in this demo is mocked in the browser.
      </Text>
    </Flex>
  );
}
