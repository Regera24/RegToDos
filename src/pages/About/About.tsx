import type { FC } from 'react';
import { Card, Row, Col, Timeline, Statistic } from 'antd';
import { 
  TrophyOutlined, 
  RocketOutlined,
  BulbOutlined,
  UserOutlined,
  SyncOutlined
} from '@ant-design/icons';

const About: FC = () => {
  const stats = [
    { title: 'Tasks Completed', value: 1, suffix: 'M+' },
    { title: 'Active Users', value: 50, suffix: 'K+' },
    { title: 'Productivity Boost', value: 85, suffix: '%' },
    { title: 'Categories Available', value: 10, suffix: '+' }
  ];

  const milestones = [
    {
      year: '9/9/2025',
      title: 'RegTodos Launch',
      description: 'Official launch of RegTodos with core task management features and user authentication'
    },
    {
      year: '10/9/2025',
      title: 'Category System',
      description: 'Added smart categorization system with 10+ predefined categories for better task organization'
    },
    {
      year: '11/9/2025',
      title: 'Calendar Integration',
      description: 'Launched powerful calendar view with week, month, and list perspectives for enhanced productivity'
    },
    {
      year: '12/9/2025',
      title: 'Analytics & Pagination',
      description: 'Introduced productivity analytics dashboard and pagination features for better user experience'
    }
  ];

  return (
    <div style={{ padding: '40px 0' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--color-text)' }}>
            About RegTodos
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-muted)', maxWidth: '800px', margin: '0 auto', lineHeight: '1.6' }}>
            RegTodos is a modern, intuitive task management application designed to help individuals and teams 
            organize their work, boost productivity, and achieve their goals with simplicity and elegance.
          </p>
        </div>

        {/* Statistics */}
        <Row gutter={[24, 24]} style={{ marginBottom: '60px' }}>
          {stats.map((stat, index) => (
            <Col xs={12} sm={6} key={index}>
              <Card style={{ textAlign: 'center', border: '1px solid var(--border-color)' }}>
                <Statistic
                  title={<span style={{ color: 'var(--color-muted)' }}>{stat.title}</span>}
                  value={stat.value}
                  suffix={stat.suffix}
                  valueStyle={{ color: 'var(--color-text)', fontWeight: 'bold' }}
                />
              </Card>
            </Col>
          ))}
        </Row>

        {/* Mission & Vision */}
        <Row gutter={[32, 32]} style={{ marginBottom: '60px' }}>
          <Col xs={24} md={12}>
            <Card style={{ height: '100%', border: '1px solid var(--border-color)' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <RocketOutlined style={{ fontSize: '3rem', color: 'var(--color-text)' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--color-text)', textAlign: 'center' }}>
                Our Mission
              </h3>
              <p style={{ color: 'var(--color-muted)', lineHeight: '1.6', textAlign: 'center' }}>
                To simplify task management and empower users to achieve more by providing an intuitive, 
                feature-rich platform that turns chaos into clarity and goals into accomplishments.
              </p>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card style={{ height: '100%', border: '1px solid var(--border-color)' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <TrophyOutlined style={{ fontSize: '3rem', color: 'var(--color-text)' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px', color: 'var(--color-text)', textAlign: 'center' }}>
                Our Vision
              </h3>
              <p style={{ color: 'var(--color-muted)', lineHeight: '1.6', textAlign: 'center' }}>
                To become the go-to productivity solution that helps millions of users worldwide 
                transform their daily tasks into meaningful achievements and long-term success.
              </p>
            </Card>
          </Col>
        </Row>

        {/* Company Timeline */}
        <div style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '40px', color: 'var(--color-text)', textAlign: 'center' }}>
            Development Journey
          </h2>
          <Timeline
            mode="left"
            items={milestones.map((milestone) => ({
              label: <span style={{ fontWeight: 'bold', color: 'var(--color-text)' }}>{milestone.year}</span>,
              children: (
                <div>
                  <h4 style={{ color: 'var(--color-text)', marginBottom: '8px' }}>{milestone.title}</h4>
                  <p style={{ color: 'var(--color-muted)', margin: 0 }}>{milestone.description}</p>
                </div>
              )
            }))}
          />
        </div>

        {/* Values */}
        <div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '40px', color: 'var(--color-text)', textAlign: 'center' }}>
            Our Values
          </h2>
          <Row gutter={[24, 24]}>
            <Col xs={24} sm={8}>
              <Card style={{ textAlign: 'center', height: '100%', border: '1px solid var(--border-color)' }}>
                <BulbOutlined style={{ fontSize: '3rem', color: 'var(--color-text)', marginBottom: '16px' }} />
                <h4 style={{ color: 'var(--color-text)', marginBottom: '12px' }}>Simplicity</h4>
                <p style={{ color: 'var(--color-muted)' }}>
                  Making complex task management simple and intuitive for everyone
                </p>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card style={{ textAlign: 'center', height: '100%', border: '1px solid var(--border-color)' }}>
                <UserOutlined style={{ fontSize: '3rem', color: 'var(--color-text)', marginBottom: '16px' }} />
                <h4 style={{ color: 'var(--color-text)', marginBottom: '12px' }}>User-Centric</h4>
                <p style={{ color: 'var(--color-muted)' }}>
                  Designing every feature with our users' productivity and satisfaction in mind
                </p>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card style={{ textAlign: 'center', height: '100%', border: '1px solid var(--border-color)' }}>
                <SyncOutlined style={{ fontSize: '3rem', color: 'var(--color-text)', marginBottom: '16px' }} />
                <h4 style={{ color: 'var(--color-text)', marginBottom: '12px' }}>Reliability</h4>
                <p style={{ color: 'var(--color-muted)' }}>
                  Providing a stable, secure platform you can depend on every day
                </p>
              </Card>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default About;
