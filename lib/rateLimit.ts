// 使用次数限制逻辑

const MAX_DAILY_COUNT = 3;
const STORAGE_KEY_PREFIX = 'repair_count_';

/**
 * 获取今日日期字符串 (YYYYMMDD 格式)
 */
function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * 获取 LocalStorage Key
 */
function getStorageKey(): string {
  return `${STORAGE_KEY_PREFIX}${getTodayString()}`;
}

/**
 * 获取今日已使用次数
 */
export function getTodayCount(): number {
  if (typeof window === 'undefined') return 0;

  const key = getStorageKey();
  const stored = localStorage.getItem(key);
  return stored ? parseInt(stored, 10) : 0;
}

/**
 * 增加使用次数
 */
export function incrementCount(): void {
  if (typeof window === 'undefined') return;

  const key = getStorageKey();
  const current = getTodayCount();
  localStorage.setItem(key, String(current + 1));

  // 清理过期数据 (保留最近 7 天)
  cleanupOldRecords();
}

/**
 * 检查今日是否还可以使用
 */
export function canUseToday(): boolean {
  return getTodayCount() < MAX_DAILY_COUNT;
}

/**
 * 获取今日剩余次数
 */
export function getRemainingCount(): number {
  return Math.max(0, MAX_DAILY_COUNT - getTodayCount());
}

/**
 * 获取最大每日次数
 */
export function getMaxDailyCount(): number {
  return MAX_DAILY_COUNT;
}

/**
 * 清理 7 天前的数据
 */
function cleanupOldRecords(): void {
  if (typeof window === 'undefined') return;

  const today = new Date();
  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
      const dateStr = key.replace(STORAGE_KEY_PREFIX, '');
      const year = parseInt(dateStr.slice(0, 4));
      const month = parseInt(dateStr.slice(4, 6)) - 1;
      const day = parseInt(dateStr.slice(6, 8));
      const recordDate = new Date(year, month, day);

      const diffDays = Math.floor((today.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays > 7) {
        keysToRemove.push(key);
      }
    }
  }

  keysToRemove.forEach(key => localStorage.removeItem(key));
}

// ==================== 后端 IP 限制逻辑 ====================

// 内存存储 (MVP 阶段，重启后清空)
const ipUsageMap = new Map<string, { date: string; count: number }>();
const MAX_IP_DAILY_COUNT = 5; // 比前端略高，容错

/**
 * 检查 IP 是否超出限制
 */
export function checkIPLimit(ip: string): boolean {
  const today = getTodayString();
  const record = ipUsageMap.get(ip);

  if (!record || record.date !== today) {
    return true; // 今天首次访问或新的一天
  }

  return record.count < MAX_IP_DAILY_COUNT;
}

/**
 * 记录 IP 使用
 */
export function recordIPUsage(ip: string): void {
  const today = getTodayString();
  const record = ipUsageMap.get(ip);

  if (!record || record.date !== today) {
    ipUsageMap.set(ip, { date: today, count: 1 });
  } else {
    ipUsageMap.set(ip, { date: today, count: record.count + 1 });
  }

  // 清理过期 IP 记录
  cleanupOldIPRecords();
}

/**
 * 清理过期 IP 记录
 */
function cleanupOldIPRecords(): void {
  const today = getTodayString();
  const keysToDelete: string[] = [];

  ipUsageMap.forEach((record, ip) => {
    if (record.date !== today) {
      keysToDelete.push(ip);
    }
  });

  keysToDelete.forEach(ip => ipUsageMap.delete(ip));
}
