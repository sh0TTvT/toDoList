import React, { useState } from 'react';
import { Table, Button, Tag, Typography, Empty, Switch, Space, Input, Modal } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

const TodoList = ({ todos, onToggleComplete, onDeleteTodo, onEditTodo }) => {
  const [searchText, setSearchText] = useState('');
  const [searchedColumn, setSearchedColumn] = useState('');

  if (!todos.length && !searchText) { // Also check for searchText to avoid showing empty when filtering returns no results
    return (
      <Empty
        description={
          <span>
            暂无待办事项, <br />
            在上方添加一个新任务吧!
          </span>
        }
      />
    );
  }

  const getCategoryColor = (category) => {
    if (!category) return 'default';
    const colors = ['blue', 'green', 'geekblue', 'volcano', 'gold', 'cyan', 'purple', 'magenta'];
    const hash = category.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };
  
  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8 }}>
        <Input
          placeholder={`搜索 ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{ marginBottom: 8, display: 'block' }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            搜索
          </Button>
          <Button onClick={() => handleReset(clearFilters)} size="small" style={{ width: 90 }}>
            重置
          </Button>
        </Space>
      </div>
    ),
    filterIcon: filtered => <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />,
    onFilter: (value, record) =>
      record[dataIndex]
        ? record[dataIndex].toString().toLowerCase().includes(value.toLowerCase())
        : '',
    onFilterDropdownVisibleChange: visible => {
      if (visible) {
        // setTimeout(() => searchInput.select(), 100);
      }
    },
  });

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

  const handleReset = clearFilters => {
    clearFilters();
    setSearchText('');
  };

  const showDeleteConfirm = (todoId) => {
    Modal.confirm({
      title: '您确定要删除这个待办事项吗?',
      icon: <ExclamationCircleOutlined />,
      content: '这个操作是不可逆的',
      okText: '确认',
      okType: 'danger',
      cancelText: '取消',
      onOk() {
        onDeleteTodo(todoId);
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };

  const categoryFilters = [...new Set(todos.map(todo => todo.category || '默认'))].map(category => ({
      text: category,
      value: category,
  }));

  const columns = [
    {
      title: '完成',
      dataIndex: 'complete',
      key: 'complete',
      render: (complete, record) => (
        <Switch
          checked={complete}
          onChange={() => onToggleComplete(record.id)}
        />
      ),
      width: '10%',
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      ...getColumnSearchProps('name'),
      render: (name, record) => (
        <Text delete={record.complete}>
          {name || '未命名任务'}
        </Text>
      ),
      width: '40%',
    },
    {
      title: '类型',
      dataIndex: 'category',
      key: 'category',
      filters: categoryFilters,
      onFilter: (value, record) => (record.category || '默认') === value,
      render: (category) => (
        <Tag color={getCategoryColor(category)}>
          {category || '默认'}
        </Tag>
      ),
      width: '15%',
    },
    {
        title: '当前状态',
        dataIndex: 'complete',
        key: 'statusTag',
        filters: [
            { text: '进行中', value: false },
            { text: '已完成', value: true },
        ],
        onFilter: (value, record) => record.complete === value,
        render: (complete) => (
            <Tag color={complete ? 'green' : 'orange'}>
                {complete ? '已完成' : '进行中'}
            </Tag>
        ),
        width: '15%',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="text" icon={<EditOutlined />} onClick={() => onEditTodo(record)}>
            编辑
          </Button>
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => showDeleteConfirm(record.id)}>
            删除
          </Button>
        </Space>
      ),
      width: '20%',
    },
  ];

  return <Table columns={columns} dataSource={todos} rowKey="id" />;
};

export default TodoList; 