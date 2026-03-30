export const docsSections = [
  {
    id: 'fs-basics',
    title: 'File System Basics',
    icon: '📁',
    topics: [
      {
        id: 'what-is-fs',
        title: 'What is a File System?',
        content: `A **file system** is the method an operating system uses to organize, store, and retrieve data on a storage device. It provides the abstraction layer between raw disk blocks and the files/directories users interact with.

**Key responsibilities:**
- **Namespace** — hierarchical directory tree (/, /home, /var)
- **Metadata** — inodes store permissions, timestamps, size, block pointers
- **Data allocation** — mapping file content to physical disk blocks
- **Access control** — permission bits (rwx), ACLs, SELinux labels

**Common Linux filesystems:**
| Filesystem | Use Case | Journal | Max File Size |
|-----------|----------|---------|---------------|
| ext4 | General purpose | Yes | 16 TB |
| XFS | Large files, high throughput | Yes | 8 EB |
| Btrfs | Snapshots, checksums | Yes (CoW) | 16 EB |
| tmpfs | RAM-backed temp storage | No | RAM size |

**SDET Relevance:** Understanding the FS layer helps you debug test failures caused by permission errors, inode exhaustion, or filesystem-specific behaviors (e.g., case sensitivity on ext4 vs HFS+).`,
      },
      {
        id: 'inodes',
        title: 'Inodes & Metadata',
        content: `An **inode** (index node) is a data structure that stores metadata about a file — everything *except* the filename and the actual data content.

**What an inode contains:**
- File type (regular, directory, symlink, socket, etc.)
- Permissions (mode bits: rwxrwxrwx)
- Owner UID and Group GID
- File size in bytes
- Timestamps: atime, mtime, ctime
- Link count (number of hard links)
- Pointers to data blocks (direct, indirect, double-indirect, triple-indirect)

**Key commands:**
\`\`\`bash
stat myfile.txt        # Show inode details
ls -i myfile.txt       # Show inode number
df -i                  # Show inode usage per partition
find / -inum 262144    # Find file by inode number
\`\`\`

**SDET Insight:** Tests that create thousands of small temp files can exhaust inodes even when disk space remains. Use \`df -i\` to monitor inode usage in CI environments. A partition at 100% IUse% will refuse to create new files.`,
      },
      {
        id: 'file-descriptors',
        title: 'File Descriptors',
        content: `A **file descriptor** (FD) is an integer that the kernel assigns to a process when it opens a file, socket, pipe, or other I/O resource.

**Standard FDs:**
| FD | Name | Default |
|----|------|---------|
| 0 | stdin | Terminal input |
| 1 | stdout | Terminal output |
| 2 | stderr | Error output |

**Lifecycle:**
1. \`open("/var/log/app.log", O_WRONLY)\` → returns fd 3
2. \`write(3, "log entry", 9)\` → writes data
3. \`close(3)\` → frees the descriptor

**Limits:**
\`\`\`bash
ulimit -n          # Soft limit (default: 1024)
ulimit -Hn         # Hard limit
cat /proc/sys/fs/file-max  # System-wide limit
\`\`\`

**SDET Insight:** File descriptor leaks are a common cause of intermittent test failures. Monitor \`/proc/<pid>/fd\` count during soak tests. A monotonically increasing FD count indicates a leak.`,
      },
    ],
  },
  {
    id: 'disk-mgmt',
    title: 'Disk Management',
    icon: '💾',
    topics: [
      {
        id: 'partitions',
        title: 'Partitions & Mount Points',
        content: `**Partitioning** divides a physical disk into isolated logical sections. Each partition can have its own filesystem and mount point.

**Partition schemes:**
- **MBR** (Master Boot Record) — legacy, max 4 primary partitions, 2TB limit
- **GPT** (GUID Partition Table) — modern, 128+ partitions, 9.4 ZB limit

**Key commands:**
\`\`\`bash
lsblk                    # List block devices and partitions
fdisk -l /dev/sda        # Show partition table
mount                    # Show mounted filesystems
mount /dev/sda2 /mnt     # Mount a partition
umount /mnt              # Unmount
findmnt --target /home   # Find mount point for a path
\`\`\`

**Mount options that matter for testing:**
- \`noexec\` — prevents execution (breaks test binaries on /tmp)
- \`nosuid\` — ignores SUID bits
- \`ro\` — read-only (breaks any write operation)
- \`noatime\` — no access time updates (improves I/O performance)

**SDET Insight:** CI runners often mount /tmp with \`noexec\`. If your tests extract and run binaries from /tmp, they'll fail with "Permission denied" — not a real bug, just a mount option issue.`,
      },
      {
        id: 'disk-usage',
        title: 'Monitoring Disk Usage',
        content: `Proactive disk monitoring prevents the #1 silent production killer: running out of space.

**Essential commands:**
\`\`\`bash
df -h              # Disk free space (human-readable)
df -i              # Inode usage
du -sh /var/log/*  # Size of each item in a directory
du -sh --max-depth=1 /  # Top-level directory sizes
ncdu /var          # Interactive disk usage explorer
\`\`\`

**Automated monitoring thresholds:**
| Level | Threshold | Action |
|-------|-----------|--------|
| Info | 70% | Log metric |
| Warning | 85% | Alert on-call |
| Critical | 95% | Page + auto-remediate |
| Full | 100% | Incident declared |

**Common space consumers in CI/CD:**
- Docker images and layers (\`/var/lib/docker\`)
- Build artifacts and caches (\`node_modules\`, \`.gradle\`)
- Test screenshots and videos
- Unrotated log files

**SDET Insight:** Add a pre-test hook that checks \`df -h\` output. If any partition is above 85%, fail fast with a clear message rather than letting tests fail mysteriously from ENOSPC errors.`,
      },
      {
        id: 'lvm',
        title: 'LVM & Dynamic Volumes',
        content: `**LVM** (Logical Volume Manager) adds a virtualization layer between physical disks and filesystems, enabling dynamic resizing.

**Architecture:**
\`\`\`
Physical Volumes (PV)  →  Volume Group (VG)  →  Logical Volumes (LV)
/dev/sda1, /dev/sdb1   →  vg_data            →  lv_app, lv_logs
\`\`\`

**Key commands:**
\`\`\`bash
pvs / vgs / lvs        # List PVs, VGs, LVs
lvextend -L +10G /dev/vg_data/lv_logs
resize2fs /dev/vg_data/lv_logs   # Extend filesystem
\`\`\`

**SDET Insight:** LVM enables creating disposable test volumes. Create a small LV, run destructive tests (fill disk, corrupt FS), then destroy it — no impact on the host. Perfect for disk-full and crash-recovery testing.`,
      },
    ],
  },
  {
    id: 'sdet-testing',
    title: 'SDET Testing',
    icon: '🧪',
    topics: [
      {
        id: 'disk-full-testing',
        title: 'Testing Disk Full Scenarios',
        content: `Disk-full testing verifies that your application handles ENOSPC gracefully rather than crashing or corrupting data.

**Test setup:**
\`\`\`bash
# Create a size-constrained filesystem
fallocate -l 100M /tmp/test-disk.img
mkfs.ext4 /tmp/test-disk.img
mkdir /tmp/constrained
mount -o loop /tmp/test-disk.img /tmp/constrained

# Fill to 95%
dd if=/dev/zero of=/tmp/constrained/filler bs=1M count=95

# Deploy and test your application
APP_LOG_DIR=/tmp/constrained/logs ./start-app
\`\`\`

**What to assert:**
1. Application returns 503 (not 500 or crash)
2. Error messages are clear and actionable
3. Monitoring alerts fire at correct thresholds
4. Application auto-recovers when space is freed
5. No data corruption in existing files
6. Graceful degradation (e.g., stop non-essential writes first)

**SDET Insight:** Always test both the *onset* (disk fills up during operation) and the *recovery* (space freed, service resumes). Many apps handle the onset but fail to recover without a restart.`,
      },
      {
        id: 'permission-testing',
        title: 'Permission & Access Control Testing',
        content: `Permission testing ensures your application respects the principle of least privilege and handles access denials correctly.

**Test matrix:**
| User | File | Expected |
|------|------|----------|
| root | /etc/shadow | read: ✓ |
| appuser | /etc/shadow | read: ✗ (EACCES) |
| appuser | /var/log/app.log | write: ✓ |
| nobody | /var/log/app.log | write: ✗ |

**Key scenarios to test:**
\`\`\`bash
# Run tests as a non-root user
su -c './run-tests' appuser

# Test with restricted permissions
chmod 000 /path/to/config.yaml
./start-app  # Should: fail with clear error, not crash

# Test SUID behavior
chmod u+s /usr/local/bin/myapp
su nobody -c '/usr/local/bin/myapp'  # Runs as owner
\`\`\`

**SDET Insight:** Many test suites pass when run as root but fail as a regular user. Always run CI tests as a non-privileged service account to catch permission assumptions early.`,
      },
      {
        id: 'crash-testing',
        title: 'Crash & Recovery Testing',
        content: `Crash testing verifies data integrity and service recovery after unexpected failures.

**Techniques:**
1. **kill -9** — abrupt process termination (no cleanup handlers run)
2. **dm-flakey** — kernel module that simulates I/O errors
3. **VM snapshots** — snapshot, corrupt, revert, verify
4. **Power cut simulation** — \`echo 1 > /proc/sysrq-trigger\` (controlled)

**Test assertions:**
\`\`\`bash
# Before crash: record state
md5sum /var/lib/app/data.db > /tmp/before.md5

# Simulate crash during write
dd if=/dev/urandom of=/var/lib/app/data.db bs=4K count=100 &
kill -9 $!

# After recovery: verify
fsck -n /dev/sda1          # FS consistency
md5sum /var/lib/app/data.db  # Data integrity
./app --verify-db          # App-level check
\`\`\`

**SDET Insight:** The most critical assertion is that after crash + recovery, the system is in a *known* state — either the write completed fully or it rolled back completely. Partial/corrupt states are the worst outcome.`,
      },
    ],
  },
  {
    id: 'debugging',
    title: 'Debugging',
    icon: '🔧',
    topics: [
      {
        id: 'strace',
        title: 'strace — System Call Tracing',
        content: `**strace** intercepts and logs system calls made by a process. It's the most powerful debugging tool for file system issues.

**Essential usage patterns:**
\`\`\`bash
# Trace file operations only
strace -e trace=file ls

# Trace a running process
strace -p $(pidof myapp) -e trace=open,read,write

# Log to file with timestamps
strace -o trace.log -tt -T myapp

# Count syscall frequency
strace -c myapp
\`\`\`

**Common patterns to look for:**
- \`open(...) = -1 ENOENT\` → file not found
- \`open(...) = -1 EACCES\` → permission denied
- \`write(...) = -1 ENOSPC\` → disk full
- \`open(...) = -1 EMFILE\` → too many open files
- \`connect(...) = -1 ECONNREFUSED\` → service not running

**SDET Insight:** When a test fails with a vague error, attach strace to the test process. The syscall log reveals exactly which file access failed and why — no guessing needed.`,
      },
      {
        id: 'lsof',
        title: 'lsof — List Open Files',
        content: `**lsof** lists all open files for all active processes. On Linux, "everything is a file" — so this includes network sockets, pipes, and devices.

**Essential patterns:**
\`\`\`bash
# All files opened by a process
lsof -p $(pidof myapp)

# Who has a file open?
lsof /var/log/app.log

# List network connections
lsof -i :8080

# Find deleted files still held open (eating disk)
lsof +L1

# Count FDs per process
lsof -c myapp | wc -l
\`\`\`

**Deleted-but-open files:**
When a file is deleted while a process holds it open, the disk space is NOT freed until the process closes the FD. This is a common cause of "disk full but du says plenty free".

\`\`\`bash
# Find the culprits
lsof +L1 | grep deleted
# Fix: restart the process or truncate via /proc/<pid>/fd/<fd>
\`\`\`

**SDET Insight:** Use \`lsof +L1\` to detect deleted-but-open files in CI environments. A build that deletes large temp files but doesn't close handles will accumulate phantom disk usage.`,
      },
      {
        id: 'proc-fs',
        title: '/proc Filesystem',
        content: `**/proc** is a virtual filesystem that exposes kernel and process information as readable files. No actual disk I/O — it's generated on-the-fly.

**Process-specific information:**
\`\`\`bash
/proc/<pid>/fd/        # Open file descriptors
/proc/<pid>/maps       # Memory mappings
/proc/<pid>/status     # Process status, memory usage
/proc/<pid>/io         # I/O statistics (read/write bytes)
/proc/<pid>/limits     # Resource limits (NOFILE, etc.)
\`\`\`

**System-wide information:**
\`\`\`bash
/proc/meminfo          # Memory statistics
/proc/diskstats        # Disk I/O counters
/proc/filesystems      # Supported filesystem types
/proc/mounts           # Currently mounted filesystems
/proc/sys/fs/file-max  # System-wide FD limit
/proc/sys/fs/inode-nr  # Inode allocation stats
\`\`\`

**SDET Insight:** Reading /proc during tests is cheap (no disk I/O) and powerful. Monitor /proc/<pid>/fd for FD leaks, /proc/<pid>/io for unexpected I/O, and /proc/<pid>/status for memory growth — all without installing extra tools.`,
      },
    ],
  },
]
