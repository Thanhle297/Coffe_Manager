import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App as AntdApp, Button, Empty, Flex, Input, List, Modal, Popconfirm, Typography } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { createArea, deleteArea, listAreas, updateArea, type Area } from '../api/areas';
import { getErrorMessage } from '../api/client';

/** Quản lý khu vực đặt bàn (Quản lý): thêm, đổi tên, sắp thứ tự, xóa khu vực không còn bàn. */
export default function AreasModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { message } = AntdApp.useApp();
  const queryClient = useQueryClient();
  const { data: areas, isLoading } = useQuery({ queryKey: ['areas'], queryFn: listAreas, enabled: open });
  const [name, setName] = useState('');

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['areas'] });
    queryClient.invalidateQueries({ queryKey: ['tables'] });
  };
  const onError = (e: unknown) => message.error(getErrorMessage(e));

  const add = useMutation({
    mutationFn: createArea,
    onSuccess: () => {
      setName('');
      refresh();
    },
    onError,
  });
  const rename = useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => updateArea(id, { name }),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: deleteArea,
    onSuccess: () => {
      message.success('Đã xóa khu vực');
      refresh();
    },
    onError,
  });
  // Đổi chỗ với khu vực kề bên; gán lại thứ tự theo vị trí để không bị trùng.
  const move = useMutation({
    mutationFn: async ({ index, dir }: { index: number; dir: -1 | 1 }) => {
      const list = [...(areas ?? [])];
      [list[index], list[index + dir]] = [list[index + dir], list[index]];
      await Promise.all(list.map((a, i) => (a.sortOrder === i + 1 ? null : updateArea(a.id, { sortOrder: i + 1 }))));
    },
    onSuccess: refresh,
    onError,
  });

  const submit = () => name.trim() && add.mutate({ name: name.trim() });

  return (
    <Modal title="Khu vực" open={open} onCancel={onClose} footer={null} destroyOnHidden>
      <Typography.Paragraph type="secondary">
        Ví dụ: Tầng 1, Sân trước, Sân sau, Vườn hoa, Ban công. Thứ tự ở đây là thứ tự trên sơ đồ bàn.
      </Typography.Paragraph>
      <Flex gap={8} style={{ marginBottom: 12 }}>
        <Input placeholder="Tên khu vực mới" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} onPressEnter={submit} />
        <Button type="primary" loading={add.isPending} onClick={submit}>
          Thêm
        </Button>
      </Flex>
      <List<Area>
        loading={isLoading}
        dataSource={areas}
        locale={{ emptyText: <Empty description="Chưa có khu vực nào" /> }}
        renderItem={(a, index) => (
          <List.Item
            key={a.id}
            actions={[
              <Button
                key="up"
                type="text"
                aria-label="Lên"
                icon={<ArrowUpOutlined />}
                disabled={index === 0 || move.isPending}
                onClick={() => move.mutate({ index, dir: -1 })}
              />,
              <Button
                key="down"
                type="text"
                aria-label="Xuống"
                icon={<ArrowDownOutlined />}
                disabled={index === (areas?.length ?? 0) - 1 || move.isPending}
                onClick={() => move.mutate({ index, dir: 1 })}
              />,
              <Popconfirm
                key="del"
                title={`Xóa ${a.name}?`}
                okText="Xóa"
                cancelText="Hủy"
                disabled={a.tableCount > 0}
                onConfirm={() => remove.mutate(a.id)}
              >
                <Button
                  type="text"
                  danger
                  aria-label={`Xóa ${a.name}`}
                  icon={<DeleteOutlined />}
                  disabled={a.tableCount > 0}
                  title={a.tableCount > 0 ? 'Khu vực còn bàn' : undefined}
                />
              </Popconfirm>,
            ]}
          >
            <Input
              key={a.name}
              variant="borderless"
              defaultValue={a.name}
              maxLength={50}
              aria-label="Tên khu vực"
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (!v) e.target.value = a.name;
                else if (v !== a.name) rename.mutate({ id: a.id, name: v });
              }}
              onPressEnter={(e) => e.currentTarget.blur()}
              suffix={<Typography.Text type="secondary">{a.tableCount} bàn</Typography.Text>}
            />
          </List.Item>
        )}
      />
    </Modal>
  );
}
