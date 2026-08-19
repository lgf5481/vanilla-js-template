/**
 * 前后端共享校验规则（单一真源）。
 * 所有校验函数均为纯函数，无运行时依赖。
 */

/** 非空字符串 */
export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/** 简单邮箱格式 */
export function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** 密码强度（至少 8 位） */
export function isValidPassword(value) {
  return typeof value === 'string' && value.length >= 8;
}

/** 语言取值归一化，非法返回 null */
export function normalizeLang(value) {
  return ['zh-CN', 'zh-TW', 'en'].includes(value) ? value : null;
}

/** 主题模式归一化，非法返回 null */
export function normalizeTheme(value) {
  return ['system', 'light', 'dark'].includes(value) ? value : null;
}

/** 校验笔记输入，返回 { ok, errors } */
export function validateNote({ title = '', content = '' } = {}) {
  const errors = {};
  if (!isNonEmptyString(title)) errors.title = 'required';
  if (typeof content !== 'string') errors.content = 'required';
  return { ok: Object.keys(errors).length === 0, errors };
}

/** 校验资料输入，返回 { ok, errors } */
export function validateProfile({ name = '', email = '' } = {}) {
  const errors = {};
  if (!isNonEmptyString(name)) errors.name = 'required';
  if (email !== '' && !isValidEmail(email)) errors.email = 'invalid';
  return { ok: Object.keys(errors).length === 0, errors };
}
