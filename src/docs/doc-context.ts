import type { ComputedRef, InjectionKey } from "vue";

export interface DocPageContext {
  slug: string;
  title: string;
  description: string;
}

export const DOC_PAGE_KEY: InjectionKey<ComputedRef<DocPageContext>> = Symbol("qiguanui-doc-page");
