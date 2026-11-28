import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { App as AntdApp, Button, Dropdown, Empty, Flex, Form, Input, InputNumber, Modal, Segmented, Spin } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CoffeeOutlined,
  EditOutlined,
  MoreOutlined,
  PlusOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { listAreas } from '../api/areas';
import { getErrorMessage } from '../api/client';
import AreaSelect from '../components/AreaSelect';
import AreasModal from '../components/AreasModal';
import { openOrder } from '../api/orders';
import {
  createTable,
  groupByArea,
  listTables,
  setTableStatus,
  tableStatusLabel,
  type DiningTable,
  type TableInput,
  type TableStatus,
} from '../api/tables';
import { useAuth } from '../auth/useAuth';
import { fmtMoney } from '../utils/format';
import './pos.css';

const statusIcon: Record<TableStatus, React.ReactNode> = {
  AVAILABLE: <CheckCircleOutlined />,
  SELECTING: <EditOutlined />,
  OCCUPIED: <CoffeeOutlined />,
};

const minutesSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));

/** Sơ đồ bàn: trang chính khi bán hàng. */
export default function TablesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isManager = user?.role === 'MANAGER';
  const { message } = AntdApp.useApp();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: () => listTables(),
    refetchInterval: 15_000,
  });
  const onError = (e: unknown) => message.error(getErrorMessage(e));
  const { data: areas } = useQuery({ queryKey: ['areas'], queryFn: listAreas });
  const [area, setArea] = useState<number | 'all'>('all');
  const tables = (data ?? []).filter((t) => area === 'all' || t.areaId === area);
  const groups = groupByArea(tables);
  const areaName = areas?.find((a) => a.id === area)?.name;

  const [adding, setAdding] = useState(false);
  const [managingAreas, setManagingAreas] = useState(false);
  const [form] = Form.useForm<TableInput>();

  const openAdd = () => {
    form.resetFields();
    form.setFieldsValue({ areaId: area === 'all' ? (areas?.[0]?.id ?? null) : area });
    setAdding(true);
  };

  const createMutation = useMutation({
    mutationFn: createTable,
    onSuccess: (t) => {
      message.success(`Đã thêm ${t.name}`);
      setAdding(false);
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
    onError,
  });

  const openMutation = useMutation({
    mutationFn: openOrder,
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      queryClient.setQueryData(['order', order.id], order);
      navigate(`/orders/${order.id}`);
    },
    onError,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'AVAILABLE' | 'OCCUPIED' }) => setTableStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tables'] }),
    onError,
  });

  const onClick = (t: DiningTable) => {
    if (t.currentOrder) navigate(`/orders/${t.currentOrder.id}`);
    else openMutation.mutate(t.id);
  };

  const counts = tables.reduce<Record<TableStatus, number>>((acc, t) => ({ ...acc, [t.status]: acc[t.status] + 1 }), {
    AVAILABLE: 0,
    SELECTING: 0,
    OCCUPIED: 0,
  });

  return (
    <Flex vertical gap={16}>
      <Flex gap={16} align="center" justify="space-between" wrap>
        {(areas?.length ?? 0) > 1 || area !== 'all' ? (
          <Segmented<number | 'all'>
            size="large"
            value={area}
            onChange={setArea}
            options={[{ value: 'all', label: 'Tất cả' }, ...(areas ?? []).map((a) => ({ value: a.id, label: a.name }))]}
          />
        ) : (
          <span />
        )}
        <Flex gap={8} wrap align="center">
          <Flex gap={8} wrap role="list" aria-label="Số bàn theo trạng thái">
            {(Object.keys(statusIcon) as TableStatus[]).map((s) => (
              <span key={s} role="listitem" className="pos-legend" data-status={s}>
                {statusIcon[s]} {tableStatusLabel[s]} <b>{counts[s]}</b>
              </span>
            ))}
          </Flex>
          {isManager && (
            <>
              <Button icon={<SettingOutlined />} onClick={() => setManagingAreas(true)}>
                Khu vực
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
                Thêm bàn
              </Button>
            </>
          )}
        </Flex>
      </Flex>

      <Modal
        title="Thêm bàn"
        open={adding}
        okText="Thêm"
        cancelText="Hủy"
        confirmLoading={createMutation.isPending}
        onOk={() => form.submit()}
        onCancel={() => setAdding(false)}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) =>
            createMutation.mutate({
              name: v.name.trim(),
              areaId: v.areaId ?? null,
              seats: v.seats ?? null,
              sortOrder: Math.max(0, ...(data ?? []).map((t) => t.sortOrder)) + 1,
            })
          }
        >
          <Form.Item
            name="name"
            label="Tên bàn"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Vui lòng nhập tên bàn',
              },
            ]}
          >
            <Input maxLength={50} placeholder="Bàn 1" autoFocus />
          </Form.Item>
          <Flex gap={16}>
            <Form.Item name="areaId" label="Khu vực" style={{ flex: 2 }}>
              <AreaSelect />
            </Form.Item>
            <Form.Item name="seats" label="Số chỗ" style={{ flex: 1 }}>
              <InputNumber min={1} max={100} precision={0} style={{ width: '100%' }} />
            </Form.Item>
          </Flex>
        </Form>
      </Modal>

      <AreasModal open={managingAreas} onClose={() => setManagingAreas(false)} />

      <Spin spinning={isLoading || openMutation.isPending}>
        {data && data.length === 0 ? (
          <Empty description={isManager ? 'Chưa có bàn nào. Bấm "Thêm bàn" để tạo.' : 'Chưa có bàn nào. Hãy nhờ Quản lý thêm bàn.'} />
        ) : (
          <Flex vertical gap={24}>
            {area !== 'all' && tables.length === 0 && <Empty description={`${areaName ?? 'Khu vực'} chưa có bàn nào.`} />}
            {groups.map(({ key, name, tables: list }) => (
              <section key={key ?? 'none'} aria-label={name}>
                {(groups.length > 1 || key === null) && (
                  <h2 className="pos-floor-title">
                    {name} <span>{list.length} bàn</span>
                  </h2>
                )}
                <div className="pos-grid">
                  {list.map((t) => {
                    const o = t.currentOrder;
                    const mins = o ? minutesSince(o.createdAt) : 0;
                    return (
                      <div
                        key={t.id}
                        className="pos-table"
                        data-status={t.status}
                        role="button"
                        tabIndex={0}
                        onClick={() => onClick(t)}
                        onKeyDown={(e) => {
                          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            onClick(t);
                          }
                        }}
                      >
                        <div className="pos-table-top">
                          <span className="pos-table-name">{t.name}</span>
                          {!o ? (
                            <Dropdown
                              trigger={['click']}
                              menu={{
                                items: [
                                  t.status === 'OCCUPIED'
                                    ? {
                                        key: 'AVAILABLE',
                                        label: 'Đặt về trống',
                                      }
                                    : {
                                        key: 'OCCUPIED',
                                        label: 'Đánh dấu có khách',
                                      },
                                ],
                                onClick: ({ key, domEvent }) => {
                                  domEvent.stopPropagation();
                                  statusMutation.mutate({
                                    id: t.id,
                                    status: key as 'AVAILABLE' | 'OCCUPIED',
                                  });
                                },
                              }}
                            >
                              <Button
                                type="text"
                                aria-label={`Đổi trạng thái ${t.name}`}
                                icon={<MoreOutlined />}
                                onClick={(e) => e.stopPropagation()}
                                style={{ width: 40, height: 40 }}
                              />
                            </Dropdown>
                          ) : (
                            <span className="pos-table-time" data-late={mins >= 60}>
                              <ClockCircleOutlined /> {mins} phút
                            </span>
                          )}
                        </div>

                        <span className="pos-table-status">
                          {statusIcon[t.status]} {tableStatusLabel[t.status]}
                        </span>

                        {o ? (
                          <div className="pos-table-order">
                            <strong>{fmtMoney(o.subtotal)}</strong>
                            <span>
                              {o.itemCount} ly
                              {o.customerName && (
                                <>
                                  {' · '}
                                  <UserOutlined /> {o.customerName}
                                </>
                              )}
                            </span>
                          </div>
                        ) : (
                          <div className="pos-table-foot">
                            <span className="pos-seats" aria-label={t.seats ? `${t.seats} chỗ` : undefined}>
                              {t.seats ? (
                                t.seats <= 8 ? (
                                  Array.from({ length: t.seats }, (_, i) => <i key={i} />)
                                ) : (
                                  <>
                                    <i /> {t.seats} chỗ
                                  </>
                                )
                              ) : null}
                            </span>
                            <span className="pos-table-hint">Chạm để mở đơn</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </Flex>
        )}
      </Spin>
    </Flex>
  );
}
