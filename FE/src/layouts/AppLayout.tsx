import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Badge, Button, Drawer, Dropdown, Flex, Grid, Layout, Menu, Typography } from 'antd';
import type { MenuProps } from 'antd';
import {
  AppstoreOutlined,
  BookOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  DollarOutlined,
  IdcardOutlined,
  TagsOutlined,
  PlusSquareOutlined,
  AuditOutlined,
  CoffeeOutlined,
  FireOutlined,
  DatabaseOutlined,
  ExperimentOutlined,
  ExportOutlined,
  ImportOutlined,
  ShopOutlined,
  GiftOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ContactsOutlined,
  ShoppingCartOutlined,
  TableOutlined,
  FileTextOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { getLowStock } from '../api/inventory';
import { roleLabel, type Role } from '../api/auth';
import { useAuth } from '../auth/useAuth';
import { colors } from '../theme';

const { Sider, Header, Content } = Layout;

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  roles?: Role[];
  children?: Omit<NavItem, 'children'>[];
}

const navItems: NavItem[] = [
  { key: '/', label: 'Trang chủ', icon: <HomeOutlined /> },
  { key: '/tables', label: 'Sơ đồ bàn', icon: <TableOutlined /> },
  {
    key: 'sales',
    label: 'Bán hàng',
    icon: <ShoppingCartOutlined />,
    children: [
      { key: '/orders', label: 'Hóa đơn', icon: <FileTextOutlined /> },
      { key: '/tables/manage', label: 'Quản lý bàn', icon: <SettingOutlined />, roles: ['MANAGER'] },
    ],
  },
  { key: '/customers', label: 'Khách hàng', icon: <ContactsOutlined /> },
  {
    key: 'menu',
    label: 'Thực đơn',
    icon: <BookOutlined />,
    children: [
      { key: '/drinks', label: 'Đồ uống', icon: <CoffeeOutlined /> },
      { key: '/toppings', label: 'Topping', icon: <PlusSquareOutlined /> },
      { key: '/drink-categories', label: 'Danh mục', icon: <TagsOutlined /> },
    ],
  },
  {
    key: 'inventory',
    label: 'Kho',
    icon: <DatabaseOutlined />,
    children: [
      { key: '/ingredients', label: 'Nguyên liệu', icon: <ExperimentOutlined /> },
      { key: '/ingredient-categories', label: 'Loại nguyên liệu', icon: <AppstoreOutlined /> },
      { key: '/suppliers', label: 'Nhà cung cấp', icon: <ShopOutlined /> },
      { key: '/prep', label: 'Sơ chế', icon: <FireOutlined /> },
      { key: '/stock-in', label: 'Phiếu nhập', icon: <ImportOutlined /> },
      { key: '/stock-out', label: 'Phiếu xuất', icon: <ExportOutlined /> },
      { key: '/stock-counts', label: 'Kiểm kê', icon: <AuditOutlined /> },
    ],
  },
  {
    key: 'staff',
    label: 'Nhân sự',
    icon: <IdcardOutlined />,
    roles: ['MANAGER'],
    children: [
      { key: '/employees', label: 'Nhân viên', icon: <IdcardOutlined /> },
      { key: '/shifts', label: 'Ca làm việc', icon: <ClockCircleOutlined /> },
      { key: '/attendances', label: 'Chấm công', icon: <CalendarOutlined /> },
      { key: '/payrolls', label: 'Bảng lương', icon: <DollarOutlined /> },
    ],
  },
  { key: '/reports', label: 'Báo cáo', icon: <BarChartOutlined />, roles: ['MANAGER'] },
  { key: '/loyalty', label: 'Ưu đãi khách hàng', icon: <GiftOutlined />, roles: ['MANAGER'] },
  { key: '/accounts', label: 'Tài khoản', icon: <TeamOutlined />, roles: ['MANAGER'] },
];

const pageTitles: Record<string, string> = {
  '/': 'Trang chủ',
  '/tables': 'Sơ đồ bàn',
  '/tables/manage': 'Quản lý bàn',
  '/orders': 'Hóa đơn',
  '/customers': 'Khách hàng',
  '/drinks': 'Đồ uống',
  '/toppings': 'Topping',
  '/drink-categories': 'Danh mục đồ uống',
  '/ingredients': 'Nguyên liệu',
  '/ingredient-categories': 'Loại nguyên liệu',
  '/suppliers': 'Nhà cung cấp',
  '/stock-in': 'Phiếu nhập kho',
  '/stock-out': 'Phiếu xuất kho',
  '/prep': 'Sơ chế',
  '/stock-counts': 'Kiểm kê kho',
  '/loyalty': 'Ưu đãi khách hàng',
  '/accounts': 'Quản lý tài khoản',
  '/employees': 'Nhân viên',
  '/shifts': 'Ca làm việc',
  '/attendances': 'Chấm công',
  '/payrolls': 'Bảng lương',
  '/reports': 'Báo cáo',
  '/change-password': 'Đổi mật khẩu',
};

/** Chọn mục menu theo tiền tố đường dẫn dài nhất, ví dụ /orders/12 sáng mục /orders. */
function selectedNavKey(pathname: string): string {
  const keys = navItems.flatMap((i) => (i.children ? i.children.map((c) => c.key) : [i.key]));
  const match = keys
    .filter((k) => (k === '/' ? pathname === '/' : pathname === k || pathname.startsWith(k + '/')))
    .sort((a, b) => b.length - a.length)[0];
  return match ?? pathname;
}

function groupOf(key: string): string | undefined {
  return navItems.find((i) => i.children?.some((c) => c.key === key))?.key;
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = Grid.useBreakpoint().lg === false;
  const selectedKey = selectedNavKey(pathname);
  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    const g = groupOf(selectedNavKey(pathname));
    return Array.from(new Set(['inventory', ...(g ? [g] : [])]));
  });

  const { data: lowStock } = useQuery({
    queryKey: ['ingredients', 'low-stock'],
    queryFn: getLowStock,
    enabled: !!user && !user.mustChangePassword,
    refetchInterval: 60_000,
  });
  const warningCount = lowStock?.length ?? 0;

  // Badge đứng cạnh nhãn (không bọc nhãn) để nhãn giữ màu chữ của menu.
  const withBadge = (label: string) => (
    <span>
      {label}
      <Badge count={warningCount} size="small" style={{ marginInlineStart: 8 }} />
    </span>
  );

  if (!user) return null;

  // Ẩn mục theo vai trò; khi bắt buộc đổi mật khẩu thì không hiện mục nào.
  // Nhóm chỉ còn một mục thì hiện thẳng mục đó, đỡ phải bấm mở nhóm.
  const menuItems: MenuProps['items'] = user.mustChangePassword
    ? []
    : navItems
        .filter((item) => !item.roles || item.roles.includes(user.role))
        .map(({ key, label, icon, children }) => {
          const kids = children?.filter((c) => !c.roles || c.roles.includes(user.role));
          if (kids?.length === 1) return { key: kids[0].key, icon: kids[0].icon, label: kids[0].label };
          return {
            key,
            icon,
            label: key === 'inventory' ? withBadge(label) : label,
            children: kids?.map((c) => ({
              key: c.key,
              icon: c.icon,
              label: c.key === '/ingredients' ? withBadge(c.label) : c.label,
            })),
          };
        });

  const userMenu: MenuProps['items'] = [
    { key: 'account', label: 'Tài khoản', icon: <UserOutlined /> },
    { type: 'divider' },
    { key: 'logout', label: 'Đăng xuất', icon: <LogoutOutlined />, danger: true },
  ];

  const onUserMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') logout();
    else navigate('/change-password');
  };

  const brand = (showText: boolean) => (
    <Flex
      align="center"
      gap={10}
      justify={showText ? 'flex-start' : 'center'}
      style={{ height: 64, padding: showText ? '0 24px' : 0, color: '#fff', overflow: 'hidden' }}
    >
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          flex: 'none',
          width: 34,
          height: 34,
          borderRadius: 8,
          fontSize: 18,
          color: colors.espresso,
          background: colors.latte,
        }}
      >
        <CoffeeOutlined />
      </span>
      {showText && (
        <Typography.Text strong style={{ color: '#fff', fontSize: 16, whiteSpace: 'nowrap' }}>
          Coffee Manager
        </Typography.Text>
      )}
    </Flex>
  );

  const menu = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[selectedKey]}
      openKeys={openKeys}
      onOpenChange={setOpenKeys}
      items={menuItems}
      onClick={({ key }) => {
        navigate(key);
        setDrawerOpen(false);
      }}
    />
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider
          collapsible
          trigger={null}
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={232}
          className="app-sider"
          style={{ position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}
        >
          {brand(!collapsed)}
          {menu}
        </Sider>
      )}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          size={264}
          closable={false}
          styles={{ body: { padding: 0, background: colors.espresso }, header: { display: 'none' } }}
        >
          {brand(true)}
          {menu}
        </Drawer>
      )}
      <Layout>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: isMobile ? '0 12px' : '0 24px',
            borderBottom: `1px solid ${colors.line}`,
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Flex align="center" gap={12} style={{ minWidth: 0 }}>
            <Button
              type="text"
              aria-label={isMobile ? 'Mở menu' : collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
              icon={isMobile || collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => (isMobile ? setDrawerOpen(true) : setCollapsed(!collapsed))}
              style={{ fontSize: 18, color: colors.brown }}
            />
            <Typography.Text strong ellipsis style={{ fontSize: 18, color: colors.espresso }}>
              {pageTitles[pathname] ?? (pathname.startsWith('/orders/') ? 'Gọi món' : '')}
            </Typography.Text>
          </Flex>
          <Dropdown menu={{ items: userMenu, onClick: onUserMenuClick }} trigger={['click']}>
            <Flex align="center" gap={10} style={{ cursor: 'pointer' }} role="button" tabIndex={0} aria-label="Menu tài khoản">
              <Avatar style={{ background: colors.brown }}>{user.fullName.charAt(0).toUpperCase()}</Avatar>
              {!isMobile && (
                <Flex vertical style={{ lineHeight: 1.25 }}>
                  <Typography.Text strong>{user.fullName}</Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {roleLabel[user.role]}
                  </Typography.Text>
                </Flex>
              )}
            </Flex>
          </Dropdown>
        </Header>
        <Content style={{ padding: isMobile ? 12 : 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
