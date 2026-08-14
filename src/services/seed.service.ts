import { selectRows } from '../supabase/db'
import type { Employee, Task } from '../types'
import { addDays, toDateOnly, uid } from '../lib/utils'
import { createEmployee } from './employee.service'
import { createTask } from './task.service'
import { ensureSettings } from './settings.service'

const DEMO_PASSWORD = 'Demo@1234'

export interface SeedResult {
  employeesCreated: string[]
  tasksCreated: string[]
  skipped: string[]
}

interface SeedEmployee {
  fullName: string
  email: string
  phone: string
  department: string
  designation: string
}

const DEMO_EMPLOYEES: SeedEmployee[] = [
  { fullName: 'Rahul Sharma', email: 'rahul@demo.com', phone: '+91 98111 00001', department: 'Sales', designation: 'Sales Executive' },
  { fullName: 'Priya Verma', email: 'priya@demo.com', phone: '+91 98111 00002', department: 'Marketing', designation: 'Marketing Executive' },
  { fullName: 'Aman Khan', email: 'aman@demo.com', phone: '+91 98111 00003', department: 'Customer Support', designation: 'Support Executive' },
  { fullName: 'Neha Singh', email: 'neha@demo.com', phone: '+91 98111 00004', department: 'Development', designation: 'Developer' },
]

interface SeedTaskInput {
  title: string
  description: string
  employeeId: string
  employeeName: string
  employeeUid: string
  department: string
  priority: Task['priority']
  status: Task['status']
  taskType: Task['taskType']
  dueOffset: number
  dueTime: string
}

function buildTasks(employees: Employee[]): SeedTaskInput[] {
  const byDept = (dept: string) => employees.find((e) => e.department === dept)
  const rahul = byDept('Sales')!
  const priya = byDept('Marketing')!
  const aman = byDept('Customer Support')!
  const neha = byDept('Development')!
  const uidOf = (e: Employee) => e.uid || ''
  return [
    { title: 'Follow up with leads', description: 'Call all new leads from yesterday and update the CRM with outcomes.', employeeId: rahul.id, employeeName: rahul.fullName, employeeUid: uidOf(rahul), department: 'Sales', priority: 'high', status: 'in_progress', taskType: 'daily', dueOffset: 0, dueTime: '18:00' },
    { title: 'Update CRM', description: 'Update all customer leads with latest contact information and follow-up status.', employeeId: rahul.id, employeeName: rahul.fullName, employeeUid: uidOf(rahul), department: 'Sales', priority: 'medium', status: 'pending', taskType: 'one_time', dueOffset: 2, dueTime: '17:00' },
    { title: 'Prepare daily sales report', description: 'Compile daily sales numbers and share the report with management.', employeeId: rahul.id, employeeName: rahul.fullName, employeeUid: uidOf(rahul), department: 'Sales', priority: 'high', status: 'completed', taskType: 'daily', dueOffset: -1, dueTime: '19:00' },
    { title: 'Check customer emails', description: 'Review customer emails, respond to queries and escalate critical issues.', employeeId: aman.id, employeeName: aman.fullName, employeeUid: uidOf(aman), department: 'Customer Support', priority: 'medium', status: 'pending', taskType: 'daily', dueOffset: 0, dueTime: '11:00' },
    { title: 'Resolve support tickets', description: 'Close all open support tickets from the last 24 hours.', employeeId: aman.id, employeeName: aman.fullName, employeeUid: uidOf(aman), department: 'Customer Support', priority: 'urgent', status: 'overdue', taskType: 'one_time', dueOffset: -2, dueTime: '16:00' },
    { title: 'Social media posting', description: 'Schedule and publish social media posts for all channels.', employeeId: priya.id, employeeName: priya.fullName, employeeUid: uidOf(priya), department: 'Marketing', priority: 'medium', status: 'in_progress', taskType: 'daily', dueOffset: 0, dueTime: '12:00' },
    { title: 'Weekly marketing report', description: 'Prepare the weekly marketing performance report with channel analytics.', employeeId: priya.id, employeeName: priya.fullName, employeeUid: uidOf(priya), department: 'Marketing', priority: 'high', status: 'completed', taskType: 'weekly', dueOffset: -3, dueTime: '18:00' },
    { title: 'Website QA', description: 'Run full QA pass on the website - check forms, links and checkout flow.', employeeId: neha.id, employeeName: neha.fullName, employeeUid: uidOf(neha), department: 'Development', priority: 'high', status: 'pending', taskType: 'weekly', dueOffset: 1, dueTime: '17:00' },
    { title: 'Deploy backend update', description: 'Deploy the latest backend update to production after testing.', employeeId: neha.id, employeeName: neha.fullName, employeeUid: uidOf(neha), department: 'Development', priority: 'urgent', status: 'in_progress', taskType: 'one_time', dueOffset: 0, dueTime: '20:00' },
    { title: 'Monthly performance report', description: 'Prepare the monthly team performance report.', employeeId: priya.id, employeeName: priya.fullName, employeeUid: uidOf(priya), department: 'Marketing', priority: 'medium', status: 'completed', taskType: 'monthly', dueOffset: -5, dueTime: '18:00' },
  ]
}

export async function seedDemoData(adminUserId: string, adminName: string): Promise<SeedResult> {
  await ensureSettings()
  const result: SeedResult = { employeesCreated: [], tasksCreated: [], skipped: [] }

  const existing = await selectRows<Employee>('employees')
  const existingEmails = new Set(existing.map((e) => (e.email || '').toLowerCase()))

  const employees: Employee[] = []
  for (const demo of DEMO_EMPLOYEES) {
    const key = demo.email.toLowerCase()
    if (existingEmails.has(key)) {
      result.skipped.push(demo.fullName)
      const match = existing.find((e) => e.email.toLowerCase() === key)
      if (match) employees.push(match)
      continue
    }
    const emp = await createEmployee({
      fullName: demo.fullName,
      email: demo.email,
      phone: demo.phone,
      department: demo.department,
      designation: demo.designation,
      status: 'active',
      joiningDate: toDateOnly(new Date()),
      createAccount: true,
      password: DEMO_PASSWORD,
    })
    employees.push(emp)
    result.employeesCreated.push(demo.fullName)
  }

  const today = toDateOnly(new Date())
  for (const t of buildTasks(employees)) {
    if (!t.employeeUid) continue
    await createTask({
      title: t.title,
      description: t.description,
      assignedTo: t.employeeId,
      assignedToName: t.employeeName,
      assignedToUid: t.employeeUid,
      assignedBy: adminUserId,
      assignedByName: adminName,
      department: t.department,
      priority: t.priority,
      status: t.status,
      taskType: t.taskType,
      startDate: addDays(today, t.dueOffset),
      dueDate: addDays(today, t.dueOffset),
      dueTime: t.dueTime,
      estimatedHours: 2,
      checklist:
        t.taskType === 'one_time'
          ? [{ id: uid(), title: 'Review requirements', done: t.status === 'completed' }, { id: uid(), title: 'Complete the work', done: t.status === 'completed' }]
          : [],
      notes: '',
    })
    result.tasksCreated.push(t.title)
  }

  return result
}
