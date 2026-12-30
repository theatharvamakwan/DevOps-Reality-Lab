export const linuxReference: Record<string, string> = {
  "df -h": "Shows free and used space on each mounted filesystem in readable units.",
  "du -h --max-depth=1 /var/log/shop": "Summarizes the space used by immediate subdirectories of the application log directory.",
  "top": "Shows a snapshot of CPU, memory and running processes.",
  "ps -eo pid,comm,pcpu --sort=-pcpu": "Lists processes with CPU usage, sorted highest first.",
  "free -h": "Shows RAM and swap usage, including memory available for applications.",
  "ps -eo pid,comm,rss --sort=-rss": "Lists processes by resident memory usage.",
  "iostat -xz 1": "Shows extended disk activity and latency at one-second intervals when sysstat is installed.",
  "vmstat 1": "Shows system activity, including runnable tasks and I/O wait, at one-second intervals.",
  "uptime": "Shows time running and recent load averages.",
  "systemctl status shopping-api": "Shows the current state of the fictional application service.",
  "journalctl -u shopping-api -n 30": "Shows the most recent 30 service journal entries.",
};

export function commandUse(command: string): string {
  return linuxReference[command] ?? "Inspect this simulated tool view for evidence.";
}
