import { Response } from 'express';
import { AuthRequest } from '../types';
import * as profileService from '../services/profileService';

export async function get(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { profile: await profileService.getProfile(req.user!.id) } });
}

export async function update(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { profile: await profileService.updateProfile(req.user!.id, req.body) } });
}

export async function changePassword(req: AuthRequest, res: Response) {
  res.json({ success: true, data: await profileService.changePassword(req.user!.id, req.body) });
}
