import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App as AntdApp, Button, Card, Flex, Form, Input, Modal, Popconfirm, Table, Typography } from 'antd';
import type { TableProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { getErrorMessage } from '../api/client';
import {
  createIngredientCategory,
  deleteIngredientCategory,
  listIngredientCategories,
  updateIngredientCategory,
  type IngredientCategory,
  type IngredientCategoryInput,
} from '../api/inventory';
import { useAuth } from '../auth/useAuth';

export default function IngredientCategoriesPage() {
  const { user } = useAuth();
  const isManager = user?.role === 'MANAGER';
  const { message } = AntdApp.useApp();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<IngredientCategory | 'new' | null>(null);
  const [form] = Form.useForm<IngredientCategoryInput>();

  const { data, isLoading } = useQuery({ queryKey: ['ingredient-categories'], queryFn: listIngredientCategories });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['ingredient-categories'] });
    queryClient.invalidateQueries({ queryKey: ['ingredients'] });
  };
  const onError = (e: unknown) => message.error(getErrorMessage(e));

  const saveMutation = useMutation({
    mutationFn: (v: IngredientCategoryInput) =>
      editing && editing !== 'new' ? updateIngredientCategory(editing.id, v) : createIngredientCategory(v),
    onSuccess: () => {
      message.success(editing === 'new' ? 'Đã thêm loại nguyên liệu' : 'Đã cập nhật loại nguyên liệu');
      setEditing(null);
      refresh();
    },
    onError,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteIngredientCategory,
    onSuccess: () => {
      message.success('Đã xóa loại nguyên liệu');
      refresh();
    },
    onError,
  });

  const openEditor = (c: IngredientCategory | 'new') => {
    form.resetFields();
    form.setFieldsValue(c === 'new' ? { name: '' } : { name: c.name });
    setEditing(c);
  };

  const columns: TableProps<IngredientCategory>['columns'] = [
    { title: 'Tên loại', dataIndex: 'name', render: (v: string) => <Typography.Text strong>{v}</Typography.Text> },
    { title: 'Số nguyên liệu', dataIndex: 'ingredientCount', width: 140, align: 'right' },
    ...(isManager
      ? [
          {
            title: 'Thao tác',
            width: 160,
            render: (_: unknown, c: IngredientCategory) => (
              <Flex gap={8}>
                <Button size="small" onClick={() => openEditor(c)}>
                  Sửa
                </Button>
                <Popconfirm
                  title="Xóa loại nguyên liệu này?"
                  okText="Xóa"
                  okButtonProps={{ danger: true }}
                  cancelText="Hủy"
                  disabled={!!c.ingredientCount}
                  onConfirm={() => deleteMutation.mutate(c.id)}
                >
                  <Button
                    size="small"
                    danger
                    disabled={!!c.ingredientCount}
                    title={c.ingredientCount ? 'Loại đang được dùng, hãy chuyển nguyên liệu sang loại khác trước' : undefined}
                  >
                    Xóa
                  </Button>
                </Popconfirm>
              </Flex>
            ),
          },
        ]
      : []),
  ];

  return (
    <Card
      title="Loại nguyên liệu"
      extra={
        isManager && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openEditor('new')}>
            Thêm loại
          </Button>
        )
      }
    >
      <Table<IngredientCategory> scroll={{ x: 'max-content' }} rowKey="id" columns={columns} dataSource={data} loading={isLoading} pagination={false} />

      <Modal
        title={editing === 'new' ? 'Thêm loại nguyên liệu' : 'Sửa loại nguyên liệu'}
        open={editing !== null}
        okText="Lưu"
        cancelText="Hủy"
        confirmLoading={saveMutation.isPending}
        onOk={() => form.submit()}
        onCancel={() => setEditing(null)}
        destroyOnHidden
        forceRender
      >
        <Form<IngredientCategoryInput> form={form} layout="vertical" requiredMark={false} onFinish={(v) => saveMutation.mutate(v)}>
          <Form.Item label="Tên loại" name="name" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tên loại' }]}>
            <Input maxLength={50} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
