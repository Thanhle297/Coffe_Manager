import type { ThemeConfig } from 'antd';

// Bảng màu: cà phê đen, nâu phin, giấy sữa, thêm xanh gạch bông của quán cà phê Việt.
// Đây là nguồn duy nhất cho màu: mỗi giá trị cũng được xuất ra CSS variable `--c-<tên-kebab>`.
export const colors = {
  espresso: '#2A1B12',
  roast: '#3B281B',
  brown: '#7A5236',
  caramel: '#A47551',
  latte: '#E4D8CB',
  line: '#EBE2D8',
  cream: '#F6F2EC',
  foam: '#EFE8DF',
  // Màu chữ phụ và trạng thái, đều đạt tương phản >= 4.5:1 trên nền trắng.
  muted: '#6B5A4C',
  tile: '#2F6B5A',
  tileSoft: '#E7F1ED',
  up: '#2F6B5A',
  down: '#B3261E',
  downSoft: '#FBE9E7',
  warn: '#B4380A',
  warnSoft: '#FBEEE4',
};

if (typeof document !== 'undefined') {
  for (const [name, value] of Object.entries(colors)) {
    const kebab = name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    document.documentElement.style.setProperty('--c-' + kebab, value);
  }
}

export const theme: ThemeConfig = {
  token: {
    colorPrimary: colors.brown,
    colorInfo: colors.brown,
    colorLink: colors.brown,
    colorTextBase: colors.espresso,
    colorBgLayout: colors.cream,
    colorBgContainer: '#FFFFFF',
    colorBorder: colors.latte,
    colorBorderSecondary: colors.line,
    colorTextSecondary: '#5C4A3D',
    colorTextDescription: colors.muted,
    colorTextPlaceholder: '#85756A',
    colorTextDisabled: '#A89A8D',
    colorSuccess: colors.up,
    colorError: colors.down,
    colorWarning: colors.warn,
    borderRadius: 8,
    borderRadiusLG: 12,
    fontFamily:
      "'Be Vietnam Pro', 'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
  components: {
    Layout: {
      siderBg: colors.espresso,
      headerBg: '#FFFFFF',
      bodyBg: colors.cream,
    },
    Menu: {
      darkItemBg: colors.espresso,
      darkSubMenuItemBg: colors.espresso,
      darkItemColor: '#E9DCCF',
      darkItemHoverBg: colors.roast,
      darkItemHoverColor: '#FFFFFF',
      darkItemSelectedBg: colors.brown,
      darkItemSelectedColor: '#FFFFFF',
    },
    Table: { headerBg: colors.foam, headerColor: colors.espresso, rowHoverBg: colors.cream, borderColor: colors.line },
    Button: { primaryShadow: 'none' },
  },
};
