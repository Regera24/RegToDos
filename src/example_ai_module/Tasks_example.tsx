import type { FC } from 'react';
import { useState, useEffect, useRef } from 'react';
import { 
  Card, 
  Button as AntButton, 
  List, 
  Checkbox, 
  Tag, 
  Modal, 
  Form, 
  Input, 
  Select, 
  DatePicker,
  TimePicker,
  message,
  Space,
  Dropdown,
  Spin,
  Empty,
  Pagination,
  Drawer
} from 'antd';
import type { MenuProps } from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  MoreOutlined,
  CalendarOutlined,
  FlagOutlined,
  LoginOutlined
} from '@ant-design/icons';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import dayjs from 'dayjs';
import { useAuth } from '../../contexts/AuthContext';
import type { Todo } from '../../services/todoService';
import { 
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodoCompletion,
  subscribeTodos,
  getPriorityLabel,
  getPriorityNumber,
  getAllCategories,
  getCategoryIcon,
  addCategory,
  updateCategory,
  deleteCategory
} from '../../services/todoService';
import { Link } from 'react-router-dom';
import CalendarView from '../../components/Calendar/CalendarView';
import type { ChatTurn } from '../../services/aiService';
import { parseNLToTasks, LOW_CONFIDENCE_THRESHOLD } from '../../services/aiService';
import { PageLayout } from '../../components/Layout';
import { Button } from '../../components/UI';

const { TextArea } = Input;
const { Option } = Select;

const Tasks: FC = () => {
  const { user, isLoggedIn } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [categories, setCategories] = useState<string[]>([]);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [creatingNewCategory, setCreatingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingInlineCategory, setEditingInlineCategory] = useState<string | null>(null);
  const [editingInlineName, setEditingInlineName] = useState<string>('');
  const [form] = Form.useForm();
  const [categoryForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    visible: boolean;
    type: 'todo' | 'category';
    id: string;
    name?: string;
  }>({
    visible: false,
    type: 'todo',
    id: '',
    name: ''
  });

  // AI Drawer state
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiInput, setAiInput] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiHistory, setAiHistory] = useState<ChatTurn[]>([]);
  const chatRef = useRef<HTMLDivElement | null>(null);
  
  interface UICandidate {
    id: string;
    title: string;
    priority?: 'low' | 'medium' | 'high';
    description?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    category?: string;
    confidence: number;
    selected: boolean;
  };
  const [aiCandidates, setAiCandidates] = useState<UICandidate[]>([]);

  // Subscribe to todos changes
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

  // Reset to first page when todos change significantly  
  useEffect(() => {
    const pendingCount = todos.filter(todo => !todo.completed).length;
    const completedCount = todos.filter(todo => todo.completed).length;
    const totalTodos = pendingCount + completedCount;
    const maxPage = Math.ceil(totalTodos / pageSize);
    if (currentPage > maxPage && maxPage > 0) {
      setCurrentPage(Math.max(1, maxPage));
    }
  }, [todos.length, pageSize, currentPage]);

  // Load categories when user changes
  useEffect(() => {
    const loadCategories = async () => {
      if (!user?.uid) {
        setCategories([]);
        return;
      }
      
      setCategoriesLoading(true);
      try {
        // Load all categories (defaults are automatically created during registration)
        const allCategories = await getAllCategories(user.uid);
        setCategories(allCategories);
      } catch (error) {
        console.error('Failed to load categories:', error);
        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    };
    
    loadCategories();
  }, [user?.uid]);

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: return 'red';    // high
      case 2: return 'orange'; // medium
      case 1: return 'green';  // low
      default: return 'default';
    }
  };

  const handleTodoToggle = async (todoId: string, e: CheckboxChangeEvent) => {
    if (!user?.uid) return;
    
    try {
      await toggleTodoCompletion(user.uid, todoId, e.target.checked);
      messageApi.success(e.target.checked ? 'Task completed! 🎉' : 'Task marked as pending');
    } catch (error: any) {
      messageApi.error(error.message || 'Failed to update task');
    }
  };

  const handleAddTodo = () => {
    setEditingTodo(null);
    form.resetFields();
    // Don't set any default category - leave it empty
    setIsModalVisible(true);
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    form.setFieldsValue({
      title: todo.title,
      description: todo.description,
      priority: todo.priority ? getPriorityLabel(todo.priority) : 'medium',
      category: todo.category || undefined,
      date: todo.date ? dayjs(todo.date) : null,
      startTime: todo.startTime ? dayjs(todo.startTime, 'HH:mm') : null,
      endTime: todo.endTime ? dayjs(todo.endTime, 'HH:mm') : null,
    });
    setIsModalVisible(true);
  };

  const handleDeleteTodo = (todoId: string) => {
    if (!user?.uid) return;

    setDeleteConfirmModal({
      visible: true,
      type: 'todo',
      id: todoId,
      name: ''
    });
  };

  const handleModalOk = async () => {
    if (!user?.uid) return;

    try {
      const values = await form.validateFields();
      const todoData = {
        title: values.title,
        description: values.description,
        priority: values.priority ? getPriorityNumber(values.priority) : undefined,
        category: values.category ?? null,
        date: values.date ? dayjs(values.date).format('YYYY-MM-DD') : undefined,
        startTime: values.startTime ? dayjs(values.startTime).format('HH:mm') : undefined,
        endTime: values.endTime ? dayjs(values.endTime).format('HH:mm') : undefined,
      };

      if (editingTodo) {
        // Update existing todo
        await updateTodo(user.uid, editingTodo.id, todoData);
        messageApi.success('Task updated successfully');
      } else {
        // Add new todo
        await createTodo(user.uid, todoData);
        messageApi.success('Task added successfully');
      }
      
      setIsModalVisible(false);
      form.resetFields();
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation error
        return;
      }
      messageApi.error(error.message || 'Failed to save task');
    }
  };

  const getTodoActions = (todo: Todo): MenuProps['items'] => [
    {
      key: 'edit',
      label: (
        <span style={{ color: '#000' }}>
          <EditOutlined style={{ marginRight: '8px' }} />
          Edit Task
        </span>
      ),
      onClick: () => handleEditTodo(todo),
    },
    {
      key: 'delete',
      label: (
        <span style={{ color: '#ff4d4f' }}>
          <DeleteOutlined style={{ marginRight: '8px' }} />
          Delete Task
        </span>
      ),
      onClick: () => handleDeleteTodo(todo.id),
    },
  ];

  const pendingTodos = todos.filter(todo => !todo.completed);
  const completedTodos = todos.filter(todo => todo.completed);
  
  // All todos for list view with pagination
  const allTodos = [...pendingTodos, ...completedTodos];
  
  // Calculate paginated data
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedTodos = allTodos.slice(startIndex, endIndex);
  
  // Pagination handlers
  const handlePageChange = (page: number, size?: number) => {
    setCurrentPage(page);
    if (size && size !== pageSize) {
      setPageSize(size);
      setCurrentPage(1); // Reset to first page when page size changes
    }
  };

  // Category management functions
  const refreshCategories = async () => {
    if (!user?.uid) return;
    
    setCategoriesLoading(true);
    try {
      const allCategories = await getAllCategories(user.uid);
      setCategories(allCategories);
    } catch (error) {
      console.error('Failed to refresh categories:', error);
      messageApi.error('Failed to load categories');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!user?.uid) {
      messageApi.error('Please log in to add categories');
      return;
    }

    try {
      const values = await categoryForm.validateFields();
      setCategoriesLoading(true);
      const success = await addCategory(user.uid, values.categoryName);
      
      if (success) {
        messageApi.success('Category added successfully!');
        await refreshCategories();
        setIsCategoryModalVisible(false);
        categoryForm.resetFields();
      } else {
        messageApi.error('Category already exists!');
      }
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation failed
        return;
      }
      messageApi.error('Failed to add category');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleEditCategory = (categoryName: string) => {
    setEditingCategory(categoryName);
    categoryForm.setFieldsValue({ categoryName });
    setIsCategoryModalVisible(true);
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory || !user?.uid) return;
    
    try {
      const values = await categoryForm.validateFields();
      setCategoriesLoading(true);
      const success = await updateCategory(user.uid, editingCategory, values.categoryName);
      
      if (success) {
        messageApi.success('Category updated successfully!');
        await refreshCategories();
        setIsCategoryModalVisible(false);
        setEditingCategory(null);
        categoryForm.resetFields();
      } else {
        messageApi.error('Category name already exists!');
      }
    } catch (error: any) {
      if (error.errorFields) {
        // Form validation failed
        return;
      }
      messageApi.error('Failed to update category');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleDeleteCategory = (categoryName: string) => {
    if (!user?.uid) {
      messageApi.error('Please log in to delete categories');
      return;
    }

    setDeleteConfirmModal({
      visible: true,
      type: 'category',
      id: categoryName,
      name: categoryName
    });
  };

  const handleConfirmDelete = async () => {
    if (!user?.uid) return;

    try {
      if (deleteConfirmModal.type === 'todo') {
        await deleteTodo(user.uid, deleteConfirmModal.id);
        messageApi.success('Task deleted successfully');
      } else if (deleteConfirmModal.type === 'category') {
        const success = await deleteCategory(user.uid, deleteConfirmModal.id);
        if (success) {
          messageApi.success('Category deleted successfully!');
          await refreshCategories();
          
          // Clear form field if the deleted category was selected
          const currentCategory = form.getFieldValue('category');
          if (currentCategory === deleteConfirmModal.id) {
            form.setFieldsValue({ category: undefined });
          }
        } else {
          messageApi.error('Failed to delete category');
        }
      }
      
      // Close modal
      setDeleteConfirmModal({
        visible: false,
        type: 'todo',
        id: '',
        name: ''
      });
    } catch (error: any) {
      messageApi.error(error.message || 'Failed to delete');
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirmModal({
      visible: false,
      type: 'todo',
      id: '',
      name: ''
    });
  };


  // AI actions
  const openAiDrawer = () => setAiDrawerOpen(true);
  const closeAiDrawer = () => setAiDrawerOpen(false);

  const applyConfidence = (items: Array<{ title: string; priority?: 'low' | 'medium' | 'high'; description?: string; date?: string; startTime?: string; endTime?: string; category?: string; confidence?: number; }>): UICandidate[] => {
    return items.map((t, idx) => {
      const conf = typeof t.confidence === 'number' ? t.confidence : 0.7;
      return {
        id: `${Date.now()}-${idx}`,
        title: t.title,
        priority: t.priority,
        description: t.description,
        date: t.date,
        startTime: t.startTime,
        endTime: t.endTime,
        category: t.category, // Optional in v2
        confidence: conf,
        selected: conf >= LOW_CONFIDENCE_THRESHOLD,
      };
    });
  };

  const handleAiSend = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    const newHistory: ChatTurn[] = [...aiHistory, { role: 'user', content: aiInput.trim() }];
    setAiHistory(newHistory);
    try {
      const res = await parseNLToTasks({
        text: aiInput.trim(),
        history: newHistory,
        options: { 
          locale: 'en-US',
          availableCategories: categories
        },
      });
      const candidates = applyConfidence(res.tasks ?? []);
      setAiCandidates(candidates);
      const summary = candidates.length > 0
        ? `Proposed ${candidates.length} task(s).`
        : 'I could not extract a task from your message. Could you please be more specific about what task you\'d like to create?';
      setAiHistory(h => [...h, { role: 'assistant', content: summary }]);
      setAiInput('');
    } catch (e: any) {
      messageApi.error(e.message || 'AI parsing failed');
      setAiHistory(h => [...h, { role: 'assistant', content: 'Parsing failed. Please try rephrasing.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const toggleCandidate = (id: string) => {
    setAiCandidates(cs => cs.map(c => c.id === id ? { ...c, selected: !c.selected } : c));
  };

  const selectAllCandidates = () => {
    setAiCandidates(cs => cs.map(c => ({ ...c, selected: true })));
  };

  const deselectAllCandidates = () => {
    setAiCandidates(cs => cs.map(c => ({ ...c, selected: false })));
  };

  const addSelectedCandidates = async () => {
    if (!user?.uid) return;
    const selected = aiCandidates.filter(c => c.selected);
    if (selected.length === 0) {
      messageApi.info('Please select at least one task');
      return;
    }
    try {
      for (const c of selected) {
        await createTodo(user.uid, {
          title: c.title,
          priority: c.priority ? getPriorityNumber(c.priority) : undefined,
          description: c.description || undefined,
          date: c.date || undefined,
          startTime: c.startTime || undefined,
          endTime: c.endTime || undefined,
          category: typeof c.category === 'string' ? c.category : null,
        });
      }
      messageApi.success(`Added ${selected.length} task(s)`);
      setAiCandidates([]);
    } catch (e: any) {
      messageApi.error(e.message || 'Failed to add tasks');
    }
  };

  // Auto-scroll chat to bottom on updates
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [aiHistory, aiCandidates, aiLoading]);

  // Enter to send (Shift+Enter for newline)
  const handleChatKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!aiLoading) handleAiSend();
    }
  };

  // Inline category management functions
  const handleCreateNewCategory = async () => {
    if (!newCategoryName.trim() || !user?.uid) return;
    
    setCategoriesLoading(true);
    try {
      const success = await addCategory(user.uid, newCategoryName.trim());
      if (success) {
        messageApi.success('Category created successfully!');
        await refreshCategories();
        // Set the new category as selected in the form
        form.setFieldsValue({ category: newCategoryName.trim() });
        setNewCategoryName('');
        setCreatingNewCategory(false);
      } else {
        messageApi.error('Category already exists!');
      }
    } catch (error: any) {
      messageApi.error('Failed to create category');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleInlineEditCategory = async (oldName: string, newName: string) => {
    if (!newName.trim() || !user?.uid) return false;
    
    setCategoriesLoading(true);
    try {
      const success = await updateCategory(user.uid, oldName, newName.trim());
      if (success) {
        messageApi.success('Category updated successfully!');
        await refreshCategories();
        // Update form value if the edited category was selected
        const currentCategory = form.getFieldValue('category');
        if (currentCategory === oldName) {
          form.setFieldsValue({ category: newName.trim() });
        }
        return true;
      } else {
        messageApi.error('Category name already exists!');
        return false;
      }
    } catch (error: any) {
      messageApi.error('Failed to update category');
      return false;
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Deletion is centralized via deleteConfirmModal -> handleConfirmDelete

  // Show login prompt if not authenticated
  if (!isLoggedIn) {
    return (
      <div style={{ padding: '40px 0' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <Card>
            <LoginOutlined style={{ fontSize: '4rem', color: '#000', marginBottom: '24px' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '16px', color: '#000' }}>
              Login Required
            </h2>
            <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '32px' }}>
              Please log in to manage your tasks and stay organized.
            </p>
            <Space size="large">
              <Link to="/login">
                <Button variant="primary">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary">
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
    <>
      {contextHolder}
      <PageLayout
        title="📅 Task Manager"
        subtitle={loading ? 'Loading...' : `${pendingTodos.length} pending • ${completedTodos.length} completed • Total: ${allTodos.length} tasks`}
        actions={
          <Space wrap>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'secondary'}
              onClick={() => setViewMode('list')}
            >
              📋 List View
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'primary' : 'secondary'}
              onClick={() => setViewMode('calendar')}
            >
              📅 Calendar View
            </Button>
            <Button 
              variant="ghost"
              onClick={openAiDrawer}
              disabled={loading}
            >
              🤖 AI Assistant
            </Button>
            <Button 
              variant="primary"
              icon={<PlusOutlined />}
              onClick={handleAddTodo}
              disabled={loading}
            >
              Add Task
            </Button>
          </Space>
        }
      >

        {/* Tasks Content */}
        {loading ? (
          <Card>
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Spin size="large" />
              <p style={{ marginTop: '16px', color: '#666' }}>Loading your tasks...</p>
            </div>
          </Card>
        ) : viewMode === 'calendar' ? (
          <CalendarView
            todos={todos}
            onEditTodo={handleEditTodo}
            onDeleteTodo={(todoId) => handleDeleteTodo(todoId)}
            onToggleTodo={async (todoId: string, completed: boolean) => {
              if (!user?.uid) return;
              try {
                await toggleTodoCompletion(user.uid, todoId, completed);
                messageApi.success(completed ? 'Task completed! 🎉' : 'Task marked as pending');
              } catch (error: any) {
                messageApi.error(error.message || 'Failed to update task');
              }
            }}
          />
        ) : (
          <Card>
            <List
              dataSource={paginatedTodos}
              renderItem={(todo) => (
                <List.Item
                  actions={[
                    <Dropdown 
                      menu={{ items: getTodoActions(todo) }} 
                      trigger={['click']}
                      placement="bottomRight"
                      overlayClassName="task-actions-dropdown"
                      arrow={false}
                      destroyPopupOnHide={false}
                      key="more"
                    >
                    <AntButton 
                      type="text" 
                      icon={<MoreOutlined />}
                      style={{ 
                        color: '#666',
                        border: 'none',
                        background: 'transparent'
                      }}
                    />
                    </Dropdown>
                  ]}
                  style={{ padding: '16px 0' }}
                >
                  <List.Item.Meta
                    avatar={
                      <Checkbox
                        checked={todo.completed}
                        onChange={(e) => handleTodoToggle(todo.id, e)}
                      />
                    }
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ 
                          color: '#000', 
                          fontSize: '1.1rem',
                          textDecoration: todo.completed ? 'line-through' : 'none'
                        }}>
                          {todo.title}
                        </span>
                        {todo.category ? (
                          <Tag color="purple">
                            {getCategoryIcon(todo.category)} {todo.category}
                          </Tag>
                        ) : null}
                        {todo.priority && (
                          <Tag color={getPriorityColor(todo.priority)}>
                            <FlagOutlined /> {getPriorityLabel(todo.priority)}
                          </Tag>
                        )}
                        {(todo.date || todo.startTime || todo.endTime) && (
                          <Tag color="blue">
                            <CalendarOutlined /> 
                            {todo.date && dayjs(todo.date).format('MMM DD')}
                            {todo.date && (todo.startTime || todo.endTime) && ' '}
                            {todo.startTime && todo.startTime}
                            {todo.startTime && todo.endTime && ' - '}
                            {todo.endTime && todo.endTime}
                          </Tag>
                        )}
                        {todo.completedAt && todo.completedAt.toDate && (
                          <Tag color="green">
                            ✅ Completed {dayjs(todo.completedAt.toDate()).format('MMM DD, HH:mm')}
                          </Tag>
                        )}
                      </div>
                    }
                    description={
                      todo.description && (
                        <span style={{ color: '#666' }}>{todo.description}</span>
                      )
                    }
                  />
                </List.Item>
              )}
              locale={{ 
                emptyText: (
                  <Empty
                    description={
                      <span style={{ color: '#666' }}>
                        No tasks yet. Create your first task to get started! 📝
                      </span>
                    }
                  />
                )
              }}
            />
            
            {/* Pagination */}
            {allTodos.length > 0 && (
              <div style={{ 
                marginTop: '24px', 
                textAlign: 'center',
                borderTop: '1px solid #f0f0f0',
                paddingTop: '20px'
              }}>
                <Pagination
                  current={currentPage}
                  total={allTodos.length}
                  pageSize={pageSize}
                  onChange={handlePageChange}
                  onShowSizeChange={handlePageChange}
                  showSizeChanger
                  showQuickJumper
                  showTotal={(total, range) => 
                    `${range[0]}-${range[1]} of ${total} tasks`
                  }
                  pageSizeOptions={['5', '10', '20', '50']}
                  size="default"
                />
              </div>
            )}
          </Card>
        )}

        {/* Add/Edit Task Modal */}
        <Modal
          title={editingTodo ? 'Edit Task' : 'Add New Task'}
          open={isModalVisible}
          onOk={handleModalOk}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
          }}
          okText={editingTodo ? 'Update' : 'Add'}
          okButtonProps={{ 
            style: { background: '#000', borderColor: '#000' }
          }}
        >
          <Form
            form={form}
            layout="vertical"
            name="taskForm"
          >
            <Form.Item
              label="Title"
              name="title"
              rules={[{ required: true, message: 'Please input the task title!' }]}
            >
              <Input placeholder="Enter task title" />
            </Form.Item>

            <Form.Item
              label="Description"
              name="description"
            >
              <TextArea 
                rows={3} 
                placeholder="Enter task description (optional)"
              />
            </Form.Item>

            <Form.Item
              label="Category"
              name="category"
            >
              <Select 
                placeholder="Select category (optional)"
                allowClear
                loading={categoriesLoading}
                style={{ width: '100%' }}
                optionLabelProp="label"
                dropdownRender={(menu) => (
                  <div>
                    {menu}
                    <div style={{ padding: '8px 0', borderTop: '1px solid #f0f0f0' }}>
                      {creatingNewCategory ? (
                        <div style={{ padding: '4px 12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <Input
                            size="small"
                            placeholder="Enter category name"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            onPressEnter={handleCreateNewCategory}
                            autoFocus
                          />
                          <AntButton 
                            size="small" 
                            type="primary" 
                            onClick={handleCreateNewCategory}
                            style={{ background: '#000', borderColor: '#000' }}
                          >
                            Add
                          </AntButton>
                          <AntButton 
                            size="small" 
                            onClick={() => {
                              setCreatingNewCategory(false);
                              setNewCategoryName('');
                            }}
                          >
                            Cancel
                          </AntButton>
                        </div>
                      ) : (
                        <div 
                          style={{ 
                            padding: '4px 12px', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}
                          onClick={() => setCreatingNewCategory(true)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#f5f5f5';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <PlusOutlined style={{ color: '#666' }} />
                          <span style={{ color: '#666' }}>Create new category</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                dropdownStyle={{
                  background: '#ffffff',
                  border: '1px solid #e8e8e8',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                }}
              >
                {categories.map((category) => (
                  <Option 
                    key={category} 
                    value={category} 
                    label={
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        {getCategoryIcon(category)} {category}
                      </span>
                    }
                  >
                    {editingInlineCategory === category ? (
                      <div 
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Input
                          size="small"
                          value={editingInlineName}
                          onChange={(e) => setEditingInlineName(e.target.value)}
                          onPressEnter={() => {
                            if (editingInlineName && editingInlineName !== category) {
                              handleInlineEditCategory(category, editingInlineName).then((ok) => {
                                if (ok) {
                                  setEditingInlineCategory(null);
                                  setEditingInlineName('');
                                }
                              });
                            } else {
                              setEditingInlineCategory(null);
                              setEditingInlineName('');
                            }
                          }}
                          autoFocus
                        />
                        <AntButton 
                          size="small" 
                          type="primary" 
                          onClick={() => {
                            if (editingInlineName && editingInlineName !== category) {
                              handleInlineEditCategory(category, editingInlineName).then((ok) => {
                                if (ok) {
                                  setEditingInlineCategory(null);
                                  setEditingInlineName('');
                                }
                              });
                            } else {
                              setEditingInlineCategory(null);
                              setEditingInlineName('');
                            }
                          }}
                          loading={categoriesLoading}
                          style={{ background: '#000', borderColor: '#000' }}
                        >
                          Save
                        </AntButton>
                        <AntButton 
                          size="small" 
                          onClick={() => {
                            setEditingInlineCategory(null);
                            setEditingInlineName('');
                          }}
                        >
                          Cancel
                        </AntButton>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {getCategoryIcon(category)} {category}
                        </span>
                        <Space size="small">
                          <AntButton
                            size="small"
                            type="text"
                            icon={<EditOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingInlineCategory(category);
                              setEditingInlineName(category);
                            }}
                            style={{ 
                              color: '#666',
                              padding: '0 4px',
                              height: '20px',
                              width: '20px'
                            }}
                          />
                          <AntButton
                            size="small"
                            type="text"
                            icon={<DeleteOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmModal({
                                visible: true,
                                type: 'category',
                                id: category,
                                name: category
                              });
                            }}
                            style={{ 
                              color: '#ff4d4f',
                              padding: '0 4px',
                              height: '20px',
                              width: '20px'
                            }}
                          />
                        </Space>
                      </div>
                    )}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Space style={{ width: '100%' }} direction="vertical">
              <Form.Item
                label="Priority"
                name="priority"
              >
                <Select 
                  placeholder="Select priority (optional)"
                  allowClear
                  style={{ width: '100%' }}
                  dropdownStyle={{
                    background: '#ffffff',
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Option value="high">
                    <span style={{ color: '#ff4d4f' }}>🔴 High Priority</span>
                  </Option>
                  <Option value="medium">
                    <span style={{ color: '#fa8c16' }}>🟡 Medium Priority</span>
                  </Option>
                  <Option value="low">
                    <span style={{ color: '#52c41a' }}>🟢 Low Priority</span>
                  </Option>
                </Select>
              </Form.Item>

              <Form.Item
                label="Date"
                name="date"
              >
                <DatePicker
                  format="YYYY-MM-DD"
                  placeholder="Select date (optional)"
                  style={{ width: '100%' }}
                  disabledDate={(current) => {
                    return current && current.isBefore(dayjs().startOf('day'));
                  }}
                  popupStyle={{
                    background: '#ffffff',
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}
                />
              </Form.Item>

              <Form.Item
                label="Start Time"
                name="startTime"
                dependencies={['endTime']}
                rules={[
                  {
                    validator: (_, value) => {
                      const endTime = form.getFieldValue('endTime');
                      if (!value || !endTime) {
                        return Promise.resolve();
                      }
                      const startMoment = dayjs(value, 'HH:mm');
                      const endMoment = dayjs(endTime, 'HH:mm');
                      
                      if (startMoment.isAfter(endMoment) || startMoment.isSame(endMoment)) {
                        return Promise.reject(new Error('Start time must be before end time!'));
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <TimePicker
                  format="HH:mm"
                  placeholder="Select start time (optional)"
                  style={{ width: '100%' }}
                  onChange={() => {
                    // Trigger validation for both start and end time when startTime changes
                    form.validateFields(['endTime']);
                  }}
                  disabledTime={() => {
                    const endTime = form.getFieldValue('endTime');
                    if (!endTime) {
                      return {};
                    }
                    
                    const endMoment = dayjs(endTime, 'HH:mm');
                    const endHour = endMoment.hour();
                    const endMinute = endMoment.minute();
                    
                    return {
                      disabledHours: () => {
                        // Disable all hours after end hour
                        const hours = [];
                        for (let i = endHour + 1; i < 24; i++) {
                          hours.push(i);
                        }
                        return hours;
                      },
                      disabledMinutes: (selectedHour: number) => {
                        if (selectedHour === endHour) {
                          // If same hour as end time, disable minutes from end minute onwards
                          const minutes = [];
                          for (let i = endMinute; i < 60; i++) {
                            minutes.push(i);
                          }
                          return minutes;
                        }
                        return [];
                      }
                    };
                  }}
                  popupStyle={{
                    background: '#ffffff',
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}
                />
              </Form.Item>

              <Form.Item
                label="End Time"
                name="endTime"
                dependencies={['startTime']}
                rules={[
                  {
                    validator: (_, value) => {
                      const startTime = form.getFieldValue('startTime');
                      if (!value) {
                        return Promise.resolve();
                      }
                      if (!startTime) {
                        return Promise.reject(new Error('Please select start time first!'));
                      }
                      const startMoment = dayjs(startTime, 'HH:mm');
                      const endMoment = dayjs(value, 'HH:mm');
                      
                      if (endMoment.isBefore(startMoment) || endMoment.isSame(startMoment)) {
                        return Promise.reject(new Error('End time must be after start time!'));
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <TimePicker
                  format="HH:mm"
                  placeholder="Select end time (optional)"
                  style={{ width: '100%' }}
                  onChange={() => {
                    // Trigger validation for startTime when endTime changes
                    form.validateFields(['startTime']);
                  }}
                  disabledTime={() => {
                    const startTime = form.getFieldValue('startTime');
                    if (!startTime) {
                      return {};
                    }
                    
                    const startMoment = dayjs(startTime, 'HH:mm');
                    const startHour = startMoment.hour();
                    const startMinute = startMoment.minute();
                    
                    return {
                      disabledHours: () => {
                        // Disable all hours before start hour
                        const hours = [];
                        for (let i = 0; i < startHour; i++) {
                          hours.push(i);
                        }
                        return hours;
                      },
                      disabledMinutes: (selectedHour: number) => {
                        if (selectedHour === startHour) {
                          // If same hour as start time, disable minutes up to and including start minute
                          const minutes = [];
                          for (let i = 0; i <= startMinute; i++) {
                            minutes.push(i);
                          }
                          return minutes;
                        }
                        return [];
                      }
                    };
                  }}
                  popupStyle={{
                    background: '#ffffff',
                    border: '1px solid #e8e8e8',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}
                />
              </Form.Item>
            </Space>
          </Form>
        </Modal>

        {/* Category Management Modal */}
        <Modal
          title={editingCategory ? 'Edit Category' : 'Manage Categories'}
          open={isCategoryModalVisible}
          onOk={editingCategory ? handleUpdateCategory : handleAddCategory}
          onCancel={() => {
            setIsCategoryModalVisible(false);
            setEditingCategory(null);
            categoryForm.resetFields();
          }}
          okText={editingCategory ? 'Update' : 'Add Category'}
          okButtonProps={{ 
            style: { background: '#000', borderColor: '#000' }
          }}
          confirmLoading={categoriesLoading}
          width={600}
        >
          <div>
            {/* Add/Edit Category Form */}
            <Form
              form={categoryForm}
              layout="vertical"
              style={{ marginBottom: '24px' }}
            >
              <Form.Item
                label={editingCategory ? 'Edit Category Name' : 'New Category Name'}
                name="categoryName"
                rules={[
                  { required: true, message: 'Please enter category name!' },
                  { min: 2, message: 'Category name must be at least 2 characters!' },
                  { max: 20, message: 'Category name cannot exceed 20 characters!' }
                ]}
              >
                <Input 
                  placeholder="Enter category name"
                  maxLength={20}
                />
              </Form.Item>
            </Form>

            {/* Current Categories List */}
            {!editingCategory && (
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ margin: 0, color: '#000' }}>Current Categories:</h4>
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {categoriesLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin size="large" />
                      <p style={{ marginTop: '16px', color: '#666' }}>Loading categories...</p>
                    </div>
                  ) : (
                    categories.map((category) => (
                    <div 
                      key={category}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        margin: '8px 0',
                        background: '#f8f9fa',
                        borderRadius: '8px',
                        border: '1px solid #e9ecef'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.2rem' }}>{getCategoryIcon(category)}</span>
                        <span style={{ fontWeight: '500', color: '#000' }}>{category}</span>
                      </div>
                      
                      <Space>
                        <AntButton 
                          size="small" 
                          type="text"
                          onClick={() => handleEditCategory(category)}
                          style={{ color: '#666' }}
                        >
                          ✏️
                        </AntButton>
                        <AntButton 
                          size="small" 
                          type="text"
                          danger
                          onClick={() => handleDeleteCategory(category)}
                          style={{ color: '#ff4d4f' }}
                        >
                          🗑️
                        </AntButton>
                      </Space>
                    </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          title={deleteConfirmModal.type === 'todo' ? 'Delete Task' : 'Delete Category'}
          open={deleteConfirmModal.visible}
          onOk={handleConfirmDelete}
          onCancel={handleCancelDelete}
          okText="Yes, Delete"
          cancelText="Cancel"
          okButtonProps={{
            danger: true,
            style: { background: '#ff4d4f', borderColor: '#ff4d4f' }
          }}
        >
          <p>
            {deleteConfirmModal.type === 'todo' 
              ? 'Are you sure you want to delete this task?'
              : `Are you sure you want to delete "${deleteConfirmModal.name}"? This action cannot be undone.`
            }
          </p>
        </Modal>

        {/* AI Drawer Chat */}
        <Drawer
          title="🤖 AI Assistant"
          placement="right"
          width={520}
          onClose={closeAiDrawer}
          open={aiDrawerOpen}
          destroyOnClose
          styles={{ body: { overflowX: 'hidden' } }}
        >
          <div
            ref={chatRef}
            style={{
              height: 260,
              overflowY: 'auto',
              border: '1px solid #f0f0f0',
              borderRadius: 12,
              padding: 12,
              marginBottom: 12,
              background: '#fafafa'
            }}
          >
            {aiHistory.length === 0 ? (
              <div style={{ color: '#666' }}>Start by describing your tasks in natural English.</div>
            ) : (
              aiHistory.map((t, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', justifyContent: t.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 8 }}
                >
                  <div
                    style={{
                      maxWidth: '80%',
                      padding: '8px 12px',
                      borderRadius: 16,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      background: t.role === 'user' ? '#000' : '#ffffff',
                      color: t.role === 'user' ? '#fff' : '#000',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {t.content}
                  </div>
                </div>
              ))
            )}
            {aiLoading && (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
                <Spin size="small" />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <Input.TextArea
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="e.g., Tomorrow I have a class at FPT University"
              autoSize={{ minRows: 2, maxRows: 4 }}
              onKeyDown={handleChatKeyDown}
            />
            <AntButton type="primary" onClick={handleAiSend} loading={aiLoading} style={{ background: '#000', borderColor: '#000' }}>
              Send
            </AntButton>
          </div>

          {aiCandidates.length > 0 && (
            <div>
              {(() => {
                const selectedCount = aiCandidates.filter(c => c.selected).length;
                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ color: '#000', fontWeight: 600 }}>
                      Preview tasks
                      <span style={{ marginLeft: 8, color: '#666', fontWeight: 400 }}>
                        Selected {selectedCount}/{aiCandidates.length}
                      </span>
                    </div>
                    <Space>
                      <Button onClick={selectAllCandidates}>Select all</Button>
                      <Button onClick={deselectAllCandidates}>Deselect all</Button>
                    </Space>
                  </div>
                );
              })()}
              <List
                dataSource={aiCandidates}
                renderItem={(c) => (
                  <List.Item style={{ padding: '12px 0' }}>
                    <List.Item.Meta
                      avatar={<Checkbox checked={c.selected} onChange={() => toggleCandidate(c.id)} />}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ color: '#000', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{c.title}</span>
                          {c.category && (
                            <Tag color="purple">
                              {getCategoryIcon(c.category)} {c.category}
                            </Tag>
                          )}
                          {c.priority && (
                            <Tag color={c.priority === 'high' ? 'red' : c.priority === 'medium' ? 'orange' : 'green'}>
                              <FlagOutlined /> {c.priority}
                            </Tag>
                          )}
                          {(c.date || c.startTime || c.endTime) && (
                            <Tag color="blue">
                              <CalendarOutlined /> 
                              {c.date && dayjs(c.date).format('MMM DD')}
                              {c.date && (c.startTime || c.endTime) && ' '}
                              {c.startTime && c.startTime}
                              {c.startTime && c.endTime && ' - '}
                              {c.endTime && c.endTime}
                            </Tag>
                          )}
                        </div>
                      }
                      description={
                        c.description ? <div style={{ color: '#666', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{c.description}</div> : undefined
                      }
                    />
                  </List.Item>
                )}
              />

              {(() => {
                const selectedCount = aiCandidates.filter(c => c.selected).length;
                return (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: 8 }}>
                    <AntButton type="primary" disabled={selectedCount === 0} onClick={addSelectedCandidates} style={{ background: '#000', borderColor: '#000' }}>
                      Add Selected ({selectedCount})
                    </AntButton>
                  </div>
                );
              })()}
            </div>
          )}
        </Drawer>
      </PageLayout>
    </>
  );
};

export default Tasks;
