import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Form, Input } from 'antd';
import {
  BarChartOutlined,
  CoffeeOutlined,
  InboxOutlined,
  LockOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../auth/useAuth';
import './login.css';

interface FormValues {
  username: string;
  password: string;
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (user) return <Navigate to={user.mustChangePassword ? '/change-password' : from} replace />;

  const onFinish = async ({ username, password }: FormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      const account = await login(username, password);
      navigate(account.mustChangePassword ? '/change-password' : from, { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-brand">
          <span className="login-brand-mark">
            <CoffeeOutlined />
          </span>
          Coffee Manager
        </div>

        <div className="login-hero-body">
          <div className="login-hero-text">
            <h1>Vận hành quán cà phê gọn gàng như một ly espresso</h1>
            <p>Bán hàng, kho nguyên liệu và báo cáo doanh thu trong một nơi duy nhất.</p>
            <ul className="login-features">
              <li>
                <ShoppingCartOutlined /> Gọi món và thanh toán nhanh tại bàn
              </li>
              <li>
                <InboxOutlined /> Tự động trừ kho theo công thức đồ uống
              </li>
              <li>
                <BarChartOutlined /> Báo cáo doanh thu và lợi nhuận rõ ràng
              </li>
            </ul>
          </div>

          <svg className="login-cup" viewBox="0 0 200 230" aria-hidden="true">
            <g className="login-steam">
              <path d="M70 60 C60 45 80 35 70 20" />
              <path d="M100 62 C90 45 110 33 100 14" />
              <path d="M130 60 C120 45 140 35 130 20" />
            </g>
            <ellipse cx="100" cy="212" rx="86" ry="12" fill="#000" opacity="0.35" />
            <path d="M28 78 H162 V128 C162 168 138 192 95 192 C52 192 28 168 28 128 Z" fill="#F6F2EC" />
            <path d="M162 94 H176 C196 94 196 142 170 146 L160 147" fill="none" stroke="#F6F2EC" strokeWidth="12" strokeLinecap="round" />
            <ellipse cx="95" cy="78" rx="67" ry="14" fill="#E4D8CB" />
            <ellipse cx="95" cy="79" rx="58" ry="10" fill="#7A5236" />
            <ellipse cx="95" cy="198" rx="62" ry="9" fill="#E4D8CB" />
          </svg>
        </div>

        <div className="login-footnote">Đồ án nhóm 31 · Hệ thống quản lý quán cà phê</div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <h2>Đăng nhập</h2>
          <p className="login-sub">Nhập tài khoản được Quản lý cấp để bắt đầu ca làm việc.</p>

          {error && (
            <Alert
              type="error"
              showIcon
              title={error}
              style={{ marginBottom: 16 }}
              closable={{ onClose: () => setError(null) }}
            />
          )}

          <Form<FormValues> layout="vertical" requiredMark={false} onFinish={onFinish} size="large">
            <Form.Item
              label="Tên đăng nhập"
              name="username"
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
            >
              <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
            </Form.Item>
            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting} className="login-submit">
              Đăng nhập
            </Button>
          </Form>

          <p className="login-help">Quên mật khẩu? Liên hệ Quản lý để được đặt lại.</p>
        </div>
      </section>
    </div>
  );
}
