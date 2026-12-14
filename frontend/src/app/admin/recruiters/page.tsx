"use client";

import AppShell from "@/components/layout/AppShell";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { authHeaders } from "@/lib/authHeaders";
import { Building2, CheckCircle2, Eye, Globe, Mail, MapPin, Phone, ShieldAlert, X, XCircle } from "lucide-react";

interface ContactPerson {
  name: string;
  designation: string;
  email: string;
  mobile_no?: string;
  is_primary?: boolean;
}

interface RecruiterRow {
  id: number;
  name: string;
  email: string;
  is_approved: boolean;
  portal_type: string;
  created_at: string | null;
  company?: {
    company_id: number;
    name: string;
    website?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_address?: string;
    employee_count?: number;
    annual_turnover?: string;
    sectors?: string[];
    sector?: string;
    contacts?: ContactPerson[];
  } | null;
}

export default function AdminRecruitersPage() {
  const { data: session } = useSession();
  const [recruiters, setRecruiters] = useState<RecruiterRow[]>([]);
  const [selected, setSelected] = useState<RecruiterRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  const fetchRecruiters = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/recruiters", { headers: authHeaders(session) });
      setRecruiters(res.data?.data || []);
    } catch {
      setError("Failed to load recruiter accounts.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session && isAdmin) {
      fetchRecruiters();
    } else if (session) {
      setLoading(false);
    }
  }, [session, isAdmin, fetchRecruiters]);

  const handleApprovalChange = async (id: number, approve: boolean) => {
    if (!session) return;
    setUpdatingId(id);
    setMessage("");
    setError("");
    try {
      const res = await api.put(
        `/admin/recruiters/${id}/approval`,
        { is_approved: approve },
        { headers: authHeaders(session) }
      );
      setMessage(res.data?.message || "Recruiter status updated.");
      await fetchRecruiters();
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, is_approved: approve } : null));
      }
    } catch {
      setError("Failed to update recruiter approval status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (session && !isAdmin) {
    return (
      <AppShell>
        <Paper sx={{ p: 4, borderRadius: 4, textAlign: "center" }}>
          <ShieldAlert size={40} color="#c62828" />
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 700, color: "#c62828" }}>
            Admin Access Required
          </Typography>
        </Paper>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: "#004d40", letterSpacing: -1 }}>
          Recruiter Account Approvals
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Review newly registered company recruiters and manage portal access.
        </Typography>
      </Box>

      {message && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: "#e8f5e9", color: "#2e7d32", border: "1px solid #c8e6c9", borderRadius: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{message}</Typography>
        </Paper>
      )}
      {error && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: "#ffebee", color: "#c62828", border: "1px solid #ffcdd2", borderRadius: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{error}</Typography>
        </Paper>
      )}

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          bgcolor: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: "rgba(0,121,107,0.05)" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 800, color: "#004d40", pl: 4 }}>RECRUITER</TableCell>
              <TableCell sx={{ fontWeight: 800, color: "#004d40" }}>COMPANY</TableCell>
              <TableCell sx={{ fontWeight: 800, color: "#004d40" }}>STATUS</TableCell>
              <TableCell sx={{ fontWeight: 800, color: "#004d40" }}>REGISTERED</TableCell>
              <TableCell sx={{ fontWeight: 800, color: "#004d40", textAlign: "right", pr: 4 }}>ACTIONS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                  <Typography>Loading recruiters...</Typography>
                </TableCell>
              </TableRow>
            ) : recruiters.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                  <Typography color="text.secondary">No recruiter accounts found.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              recruiters.map((rec) => (
                <TableRow key={rec.id} hover>
                  <TableCell sx={{ pl: 4 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#004d40" }}>
                      {rec.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {rec.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {rec.company?.name || "N/A"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {rec.company?.city || rec.company?.sector || ""}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={rec.is_approved ? "APPROVED" : "PENDING APPROVAL"}
                      size="small"
                      sx={{
                        fontWeight: 800,
                        fontSize: "0.65rem",
                        bgcolor: rec.is_approved ? "#e8f5e9" : "#fff3e0",
                        color: rec.is_approved ? "#2e7d32" : "#ef6c00",
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {rec.created_at ? new Date(rec.created_at).toLocaleDateString("en-IN") : "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ pr: 4 }}>
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="View Company Details">
                        <IconButton size="small" onClick={() => setSelected(rec)} sx={{ color: "#00796b" }}>
                          <Eye size={18} />
                        </IconButton>
                      </Tooltip>
                      {rec.is_approved ? (
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<XCircle size={16} />}
                          disabled={updatingId === rec.id}
                          onClick={() => handleApprovalChange(rec.id, false)}
                          sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
                        >
                          Revoke
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle2 size={16} />}
                          disabled={updatingId === rec.id}
                          onClick={() => handleApprovalChange(rec.id, true)}
                          sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
                        >
                          Approve
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" component="span" sx={{ fontWeight: 800, color: "#004d40" }}>
            {selected?.company?.name || selected?.name}
          </Typography>
          <IconButton onClick={() => setSelected(null)}>
            <X />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Stack spacing={3}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Mail size={16} color="#00796b" />
                    <Typography variant="body2"><strong>Account Email:</strong> {selected.email}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Globe size={16} color="#00796b" />
                    <Typography variant="body2"><strong>Website:</strong> {selected.company?.website || "N/A"}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <MapPin size={16} color="#00796b" />
                    <Typography variant="body2"><strong>Address:</strong> {selected.company?.postal_address || "N/A"}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Building2 size={16} color="#00796b" />
                    <Typography variant="body2"><strong>Employees:</strong> {selected.company?.employee_count || "N/A"}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="body2"><strong>Turnover:</strong> {selected.company?.annual_turnover || "N/A"}</Typography>
                </Grid>
              </Grid>

              {selected.company?.contacts && selected.company.contacts.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#004d40", mb: 1 }}>
                    REGISTERED CONTACTS
                  </Typography>
                  <Stack spacing={1.5}>
                    {selected.company.contacts.map((c, idx) => (
                      <Paper key={idx} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{c.name} ({c.designation})</Typography>
                        <Stack direction="row" spacing={3} sx={{ mt: 0.5 }}>
                          <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Mail size={13} /> {c.email}
                          </Typography>
                          <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Phone size={13} /> {c.mobile_no || "N/A"}
                          </Typography>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
