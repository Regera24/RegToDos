import type { FC } from 'react';
import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Progress, Button, Space } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  TrophyOutlined,
  LoginOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { Todo } from '../../services/todoService';
import { subscribeTodos, getPriorityLabel } from '../../services/todoService';
import Analytics from '../../components/Analytics/Analytics';

const Dashboard: FC = () => {
  const { user, isLoggedIn } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeTodos(user.uid, (todos) => {
      setTodos(todos);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  // Calculate stats from real data
  const stats = {
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    pending: todos.filter(todo => !todo.completed).length,
    overdue: todos.filter(todo => {
      if (!todo.dueDate || todo.completed) return false;
      const today = new Date();
      const dueDate = new Date(todo.dueDate);
      return dueDate < today;
    }).length,
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const recentTodos = todos
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
    .slice(0, 4)
    .map(todo => ({
      id: todo.id,
      title: todo.title,
      status: todo.completed ? 'completed' : (
        todo.dueDate && new Date(todo.dueDate) < new Date() ? 'overdue' : 'pending'
      ),
      priority: getPriorityLabel(todo.priority)
    }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#52c41a';
      case 'pending': return '#1890ff';
      case 'overdue': return '#ff4d4f';
      default: return '#666';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff4d4f';
      case 'medium': return '#faad14';
      case 'low': return '#52c41a';
      default: return '#666';
    }
  };

  // Show login prompt if not authenticated
  if (!isLoggedIn) {
    return (
      <div style={{ padding: '40px 0' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <Card>
            <LoginOutlined style={{ fontSize: '4rem', color: 'var(--color-text)', marginBottom: '24px' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--color-text)' }}>
              Login Required
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--color-muted)', marginBottom: '32px' }}>
              Please log in to view your dashboard and track your productivity.
            </p>
            <Space size="large">
              <Link to="/login">
                <Button type="primary" size="large" style={{ background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-contrast)' }}>
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="large" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                  Sign Up
                </Button>
              </Link>
            </Space>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--color-text)' }}>
            Dashboard
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-muted)' }}>
            Track your productivity and manage your tasks efficiently
          </p>
        </div>

        {/* Statistics Cards */}
        <Row gutter={[24, 24]} style={{ marginBottom: '40px' }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Tasks"
                value={stats.total}
                prefix={<TrophyOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: 'var(--color-text)' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Completed"
                value={stats.completed}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats.pending}
                prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Overdue"
                value={stats.overdue}
                prefix={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Progress and Recent Tasks */}
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={8}>
            <Card title={<span style={{ color: 'var(--color-text)' }}>Progress Overview</span>}>
              <div style={{ textAlign: 'center' }}>
                <Progress
                  type="circle"
                  percent={completionRate}
                  size={120}
                  strokeColor="#52c41a"
                />
                <h3 style={{ marginTop: '16px', color: 'var(--color-text)' }}>
                  {completionRate}% Complete
                </h3>
                <p style={{ color: 'var(--color-muted)' }}>
                  {stats.completed} of {stats.total} tasks completed
                </p>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={16}>
            <Card title={<span style={{ color: 'var(--color-text)' }}>Recent Tasks</span>}>
              <div>
                {loading ? (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <p style={{ color: 'var(--color-muted)' }}>Loading recent tasks...</p>
                  </div>
                ) : recentTodos.length > 0 ? (
                  recentTodos.map((task) => (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 0',
                        borderBottom: '1px solid #f0f0f0',
                      }}
                    >
                      <div>
                        <h4 style={{ margin: 0, color: 'var(--color-text)' }}>{task.title}</h4>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                          <span
                            style={{
                              color: getStatusColor(task.status),
                              fontSize: '12px',
                              fontWeight: 'bold',
                              textTransform: 'uppercase',
                            }}
                          >
                            {task.status}
                          </span>
                          <span
                            style={{
                              color: getPriorityColor(task.priority),
                              fontSize: '12px',
                              fontWeight: 'bold',
                              textTransform: 'uppercase',
                            }}
                          >
                            {task.priority} priority
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <p style={{ color: 'var(--color-muted)' }}>No tasks yet. Start by creating your first task!</p>
                    <Link to="/tasks">
                      <Button type="primary" style={{ background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-contrast)', marginTop: '12px' }}>
                        Create Task
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>

        {/* Productivity Tips */}
        <Card 
          title={<span style={{ color: 'var(--color-text)' }}>Productivity Tips</span>}
          style={{ marginTop: '24px' }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <CheckCircleOutlined style={{ fontSize: '2rem', color: '#52c41a', marginBottom: '8px' }} />
                <h4 style={{ color: 'var(--color-text)' }}>Break Down Large Tasks</h4>
                <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                  Split complex tasks into smaller, manageable chunks
                </p>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <ClockCircleOutlined style={{ fontSize: '2rem', color: '#1890ff', marginBottom: '8px' }} />
                <h4 style={{ color: 'var(--color-text)' }}>Set Deadlines</h4>
                <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                  Use deadlines to create urgency and stay focused
                </p>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <TrophyOutlined style={{ fontSize: '2rem', color: '#faad14', marginBottom: '8px' }} />
                <h4 style={{ color: 'var(--color-text)' }}>Celebrate Wins</h4>
                <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                  Acknowledge completed tasks to maintain motivation
                </p>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Analytics Section */}
        {todos.length > 0 && <Analytics todos={todos} />}
      </div>
    </div>
  );
};

export default Dashboard;
