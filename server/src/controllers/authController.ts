import { Request, Response } from 'express';
import * as authService from '../services/authService';

export async function register(req: Request, res: Response) {
  res.status(201).json({ success: true, data: await authService.register(req.body) });
}

export async function login(req: Request, res: Response) {
  res.status(200).json({ success: true, data: await authService.login(req.body) });
}
