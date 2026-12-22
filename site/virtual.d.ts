declare module "virtual:props" {
  const docs: Record<string, import("../scripts/props").ComponentDoc>;
  export default docs;
}
