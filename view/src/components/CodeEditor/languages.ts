// languages.ts
export interface LanguageOption {
  name: string;
  value: string;
}

export const languages: LanguageOption[] = [
  { name: 'JavaScript', value: 'javascript' },
  { name: 'Python', value: 'python' },
  { name: 'HTML', value: 'markup' },
  { name: 'CSS', value: 'css' },
  { name: 'Java', value: 'java' },
  { name: 'C', value: 'c' },
  { name: 'C++', value: 'cpp' },
  { name: 'C#', value: 'csharp' },
  { name: 'PHP', value: 'php' },
  { name: 'Ruby', value: 'ruby' },
  { name: 'Swift', value: 'swift' },
  { name: 'Go', value: 'go' },
  { name: 'TypeScript', value: 'typescript' },
  { name: 'SQL', value: 'sql' },
  { name: 'Bash', value: 'bash' },
  { name: 'JSON', value: 'json' }
];

export const defaultCode: Record<string, string> = {
  javascript: `// JavaScript 示例
function greet(name) {
  console.log('Hello, ' + name + '!');
}

const user = 'World';
greet(user);`,
  python: `# Python 示例
def greet(name):
    print(f"Hello, {name}!")

user = "World"
greet(user)`,
  markup: `<!-- HTML 示例 -->
<!DOCTYPE html>
<html>
<head>
  <title>示例页面</title>
</head>
<body>
  <h1>欢迎使用代码编辑器</h1>
  <p>这是一个HTML示例</p>
</body>
</html>`,
  css: `/* CSS 示例 */
body {
  font-family: Arial, sans-serif;
  background-color: #f0f0f0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  text-align: center;
  color: #333;
}`
};