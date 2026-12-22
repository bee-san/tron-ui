import { Form, FormRow, Slider, Switch, ThemeSwitcher } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Form>
      <FormRow label="Theme">
        <ThemeSwitcher look="cards" />
      </FormRow>
      <FormRow label="Search">
        <Slider label="Time limit" min={1} max={60} defaultValue={10} format={(v) => `${v} s`} />
        <Switch label="Find every answer" hint="Keeps going after the first one" />
      </FormRow>
    </Form>
  );
}
