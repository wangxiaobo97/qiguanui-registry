import api from "./api.json";

/**
 * 组件 API 的类型与查询入口。
 *
 * 数据来自 `scripts/build-registry.mjs` —— 它扫 `defineProps` 抽 props、扫
 * `<template>` 抽插槽，所以文档页里的表结构与真实签名同源，不会出现「文档写着
 * 有这个属性、代码里已经删了」。
 *
 * 不要手改 api.json：改组件源码后跑 `npm run build:registry`。
 */
export interface ApiProp {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string;
}

export interface ApiComponent {
  component: string;
  file: string;
  props: ApiProp[];
  types: Record<string, string>;
  emits: { name: string; payload: string }[];
  slots: string[];
  vModel: boolean;
}

export interface ApiItem {
  name: string;
  title: string;
  dir: string;
  files?: string[];
  components: ApiComponent[];
}

const DATA = api as { generatedAt: string; items: ApiItem[] };

export const API_ITEMS: ApiItem[] = DATA.items;

export function getApi(slug: string): ApiItem | undefined {
  return DATA.items.find((item) => item.name === slug);
}

export function getComponent(slug: string, component: string): ApiComponent | undefined {
  return getApi(slug)?.components.find((c) => c.component === component);
}
