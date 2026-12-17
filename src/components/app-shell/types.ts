/**
 * 应用外壳的数据形状。
 *
 * 导航是数据不是插槽：侧栏、顶栏面包屑、底部标签栏三处都要读同一份清单，
 * 用插槽就得让使用方把同一棵树写三遍，三份还会漂。这里只把「长什么样」
 * 留给 `#brand` / `#actions`，结构交给数组。
 */
export type NavEntry = {
  /** 唯一键，同时作为 active 的比较值。 */
  name: string;
  label: string;
  /** 图标名，见 components/icon/icons.json。 */
  icon: string;
  /** 右侧计数徽标，0 或缺省时不画。 */
  badge?: number;
  /** 右侧短文字标签，如 "NEW" / "BETA"。 */
  tag?: string;
  /** 覆盖默认链接。不传时用 AppShell 的 href。 */
  href?: string;
};

export type NavGroup = {
  label: string;
  items: NavEntry[];
};

export type ShellBrand = {
  /** 方形标志里的字，通常取产品名第一个字。 */
  mark: string;
  name: string;
  sub?: string;
  href?: string;
};

export type ShellUser = {
  name: string;
  role?: string;
  /** 头像里的字，不传取 name 的第一个字。 */
  initials?: string;
};
