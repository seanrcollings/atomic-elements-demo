import { Card, Flex, FormatNumber, MaterialIcon, Text } from "@atomicjolt/atomic-elements";
import type { ComponentProps, ReactNode } from "react";
import type { Course } from "../data";

type IconName = ComponentProps<typeof MaterialIcon>["icon"];

function Stat({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <Card>
      <Card.Panel>
        <Flex $gap="3" $align="center">
          <MaterialIcon icon={icon} size="large" />
          <Flex $direction="column" $gap="1">
            <Text $size="2" $color="text-clr-secondary" $transform="uppercase">
              {label}
            </Text>
            <Text $size="6" $weight="bold">
              {children}
            </Text>
          </Flex>
        </Flex>
      </Card.Panel>
    </Card>
  );
}

export function StatCards({ courses }: { courses: Course[] }) {
  const active = courses.filter((c) => c.status !== "archived");
  const students = active.reduce((sum, c) => sum + c.enrolled, 0);
  const avg = active.length ? active.reduce((sum, c) => sum + c.avgGrade, 0) / active.length : null;
  const drafts = courses.filter((c) => c.status === "draft").length;

  return (
    <div className="stat-grid">
      <Stat icon="school" label="Active courses">
        <FormatNumber value={active.length} />
      </Stat>
      <Stat icon="group" label="Students enrolled">
        <FormatNumber value={students} notation="compact" />
      </Stat>
      <Stat icon="grade" label="Average grade">
        <FormatNumber value={avg} style="percent" maximumFractionDigits={1} fallback="—" />
      </Stat>
      <Stat icon="edit_note" label="Drafts">
        <FormatNumber value={drafts} />
      </Stat>
    </div>
  );
}
