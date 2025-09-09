/** 数据类型 */
export type DataType = 'text' | 'select' | 'date' | 'number'
export const config = {
  selectOptions: {
    tag: [
      { label: '工作', value: 'work' },
      { label: '生活', value: 'life' },
      { label: '学习', value: 'study' },
    ],
    status: [
      { label: '未开始', value: 'not_started' },
      { label: '进行中', value: 'in_progress' },
      { label: '已完成', value: 'completed' },
    ],
  },
  tableColumn: {
    table: [
      {
        label: '表名称',
        prop: 'table_name',
        type: 'text' as DataType,
      }
    ],
    todos: [
      {
        label: '标题',
        prop: 'title',
        type: 'text' as DataType,
      },
      {
        label: '标签',
        prop: 'tag',
        type: 'select' as DataType,
      },
      {
        label: '状态',
        prop: 'status',
        type: 'select' as DataType,
      },
      {
        label: '内容',
        prop: 'content',
        type: 'text' as DataType,
      },
    ]
  }
}