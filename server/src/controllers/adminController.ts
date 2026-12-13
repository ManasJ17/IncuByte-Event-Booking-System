import { Response } from 'express';
import { AuthRequest } from '../types';
import * as adminService from '../services/adminService';
import * as analyticsService from '../services/analyticsService';
function getId(req: AuthRequest) {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
}

export async function dashboard(_req: AuthRequest, res: Response) {
  res.json({ success: true, data: await analyticsService.getAdminDashboard() });
}

export async function organizers(_req: AuthRequest, res: Response) {
  res.json({ success: true, data: { organizers: await adminService.listOrganizers() } });
}

export async function pendingOrganizers(_req: AuthRequest, res: Response) {
  res.json({ success: true, data: { organizers: await adminService.listOrganizers('pending') } });
}

export async function changeOrganizerStatus(req: AuthRequest, res: Response) {
  const rawAction = req.params.action;
  const action = Array.isArray(rawAction) ? rawAction[0] : rawAction;
  if (!['approve', 'reject', 'suspend', 'activate'].includes(action)) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
    return;
  }
  const organizer = await adminService.changeOrganizerStatus(getId(req), action as 'approve' | 'reject' | 'suspend' | 'activate');
  res.json({ success: true, data: { organizer } });
}
