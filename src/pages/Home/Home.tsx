import type { FC } from 'react';
import { Button, Card, Row, Col } from 'antd';
import { ArrowRightOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';

const Home: FC = () => {
  const { isDark } = useTheme();
  
  const features = [
    {
      title: 'Task Management',
      description: 'Organize and track your tasks with an intuitive interface',
      icon: '📝'
    },
    {
      title: 'Progress Tracking',
      description: 'Monitor your productivity with detailed analytics and insights',
      icon: '📈'
    },
    {
      title: 'Priority System',
      description: 'Set priorities to focus on what matters most',
      icon: '⚡'
    },
    {
      title: 'Achievement System',
      description: 'Celebrate your accomplishments and stay motivated',
      icon: '🏆'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section style={{ 
        background: isDark 
          ? 'linear-gradient(135deg, #1a1d23 0%, #2d3748 100%)'
          : 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: '100px 0',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <h1 style={{ 
            fontSize: '4rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: 'var(--color-text)',
            lineHeight: '1.2'
          }}>
            Stay <span style={{ color: 'var(--color-text)' }}>Organized</span>, Get Things Done
          </h1>
          <p style={{ 
            fontSize: '1.5rem', 
            color: 'var(--color-muted)', 
            marginBottom: '40px',
            maxWidth: '800px',
            margin: '0 auto 40px auto',
            lineHeight: '1.6'
          }}>
            The ultimate task management solution to boost your productivity. 
            Organize tasks, track progress, and achieve your goals efficiently.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/tasks">
              <Button 
                type="primary" 
                size="large"
                icon={<ArrowRightOutlined />}
                style={{ 
                  background: 'var(--accent)', 
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                  padding: '12px 32px',
                  height: 'auto',
                  fontSize: '1.1rem'
                }}
              >
                Start Managing Tasks
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button 
                size="large"
                icon={<CheckCircleOutlined />}
                style={{ 
                  color: 'var(--accent)',
                  borderColor: 'var(--accent)',
                  padding: '12px 32px',
                  height: 'auto',
                  fontSize: '1.1rem'
                }}
              >
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 0', background: 'var(--color-surface)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <h2 style={{ 
              fontSize: '3rem', 
              fontWeight: 'bold', 
              marginBottom: '16px', 
              color: 'var(--color-text)' 
            }}>
              Why Choose Our To-Do App?
            </h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-muted)', maxWidth: '600px', margin: '0 auto' }}>
              Discover the features that make task management effortless and enjoyable
            </p>
          </div>

          <Row gutter={[32, 32]}>
            {features.map((feature, index) => (
              <Col xs={24} sm={12} lg={6} key={index}>
                <Card
                  style={{ 
                    textAlign: 'center', 
                    height: '100%',
                    border: '1px solid #e8e8e8',
                    borderRadius: '12px'
                  }}
                  bodyStyle={{ padding: '40px 24px' }}
                  hoverable
                >
                  <div style={{ fontSize: '4rem', marginBottom: '24px' }}>
                    {feature.icon}
                  </div>
                  <h3 style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    marginBottom: '16px', 
                    color: 'var(--color-text)' 
                  }}>
                    {feature.title}
                  </h3>
                  <p style={{ color: 'var(--color-muted)', lineHeight: '1.6' }}>
                    {feature.description}
                  </p>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ 
        background: 'var(--color-bg)',
        color: 'var(--color-text)',
        padding: '80px 0',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <h2 style={{ 
            fontSize: '3rem', 
            fontWeight: 'bold', 
            marginBottom: '24px', 
            color: 'var(--color-text)' 
          }}>
            Ready to Boost Your Productivity?
          </h2>
          <p style={{ 
            fontSize: '1.2rem', 
            color: '#ccc', 
            marginBottom: '40px',
            maxWidth: '600px',
            margin: '0 auto 40px auto'
          }}>
            Join thousands of productive people who trust our app to stay organized and achieve their goals.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/tasks">
              <Button 
                type="primary" 
                size="large"
                style={{ 
                  background: 'var(--accent)', 
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                  padding: '12px 32px',
                  height: 'auto',
                  fontSize: '1.1rem'
                }}
              >
                Create Your First Task
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
