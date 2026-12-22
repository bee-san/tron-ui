import { Form, FormRow, Slider, Switch, ThemeSwitcher } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Form>
      <FormRow label="Theme">
        <ThemeSwitcher look="cards" />
      </FormRow>
      <FormRow label="Alarm">
        <Slider label="Delay" min={1} max={60} defaultValue={10} format={(v) => `${v} s`} />
        <Switch label="Flash the wall" hint="Never more than three times a second" />
      </FormRow>
    </Form>
  );
}
