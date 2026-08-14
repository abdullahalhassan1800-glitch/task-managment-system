import { insertRow, selectOne, selectRows, subscribeRows, updateRows, deleteRows } from '../supabase/db'
import { employeeFromRow, employeeToRow, type EmployeeRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { Employee } from '../types'
import { nowISO, uid } from '../lib/utils'
import { createAuthUser } from './user.service'

export async function listEmployees(): Promise<Employee[]> {
  const rows = await selectRows<EmployeeRow>('employees', { orderBy: 'full_name', ascending: true })
  return rows.map(employeeFromRow)
}

export function subscribeEmployees(onData: (employees: Employee[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<EmployeeRow>('employees', (rows) => onData(rows.map(employeeFromRow)), {
    orderBy: 'full_name',
    ascending: true,
  })
}

export async function getEmployee(id: string): Promise<Employee | null> {
  const row = await selectOne<EmployeeRow>('employees', [{ column: 'id', value: id }])
  return row ? employeeFromRow(row) : null
}

export interface CreateEmployeeInput {
  fullName: string
  email: string
  phone: string
  department: string
  designation: string
  profilePhoto?: string
  status: 'active' | 'inactive'
  joiningDate?: string
  createAccount: boolean
  password?: string
}

export async function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  const id = uid()
  const now = nowISO()
  const employee: Employee = {
    id,
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    phone: input.phone,
    department: input.department,
    designation: input.designation,
    profilePhoto: input.profilePhoto,
    status: input.status,
    joiningDate: input.joiningDate,
    createdAt: now,
    updatedAt: now,
  }
  if (input.createAccount) {
    try {
      const { uid: authUid } = await createAuthUser(
        employee.fullName,
        employee.email,
        input.password || 'Employee@123',
        'employee',
        {
          phone: employee.phone,
          department: employee.department,
          designation: employee.designation,
          employeeId: id,
        },
      )
      employee.uid = authUid
    } catch (err) {
      throw new Error(`Account creation failed: ${err instanceof Error ? err.message : 'unknown error'}`)
    }
  }
  await insertRow('employees', employeeToRow(employee))
  return employee
}

export async function updateEmployee(id: string, patch: Partial<Employee>): Promise<void> {
  await updateRows('employees', { ...employeeToRow(patch), updated_at: nowISO() }, [{ column: 'id', value: id }])
}

export async function deleteEmployee(id: string): Promise<void> {
  await deleteRows('employees', [{ column: 'id', value: id }])
}
