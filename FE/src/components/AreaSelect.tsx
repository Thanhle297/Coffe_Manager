import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App as AntdApp, Button, Divider, Flex, Input, Select } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { createArea, listAreas } from '../api/areas';
import { getErrorMessage } from '../api/client';

/** Ô chọn khu vực (dùng trong Form.Item), cho thêm khu vực mới ngay trong danh sách. */
export default function AreaSelect({ value, onChange }: { value?: number | null; onChange?: (v: number | null) => void }) {
  const { message } = AntdApp.useApp();
  const queryClient = useQueryClient();
  const { data: areas, isLoading } = useQuery({ queryKey: ['areas'], queryFn: listAreas });
  const [name, setName] = useState('');

  const add = useMutation({
    mutationFn: createArea,
    onSuccess: (a) => {
      setName('');
      queryClient.invalidateQueries({ queryKey: ['areas'] });
      onChange?.(a.id);
      message.success(`Đã thêm khu vực ${a.name}`);
    },
    onError: (e) => message.error(getErrorMessage(e)),
  });
  const submit = () => name.trim() && add.mutate({ name: name.trim() });

  return (
    <Select
      allowClear
      loading={isLoading}
      placeholder="Chọn khu vực (VD: Tầng 1, Sân sau, Ban công)"
      value={value ?? undefined}
      onChange={(v) => onChange?.(v ?? null)}
      options={(areas ?? []).map((a) => ({ value: a.id, label: a.name }))}
      popupRender={(menu) => (
        <>
          {menu}
          <Divider style={{ margin: '8px 0' }} />
          <Flex gap={8} style={{ padding: '0 8px 4px' }}>
            <Input
              placeholder="Tên khu vực mới"
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            <Button type="text" icon={<PlusOutlined />} loading={add.isPending} onClick={submit}>
              Thêm
            </Button>
          </Flex>
        </>
      )}
    />
  );
}
