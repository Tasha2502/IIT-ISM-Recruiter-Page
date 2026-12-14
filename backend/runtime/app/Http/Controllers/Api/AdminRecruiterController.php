<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminRecruiterController extends Controller
{
    private function ensureAdmin()
    {
        $user = Auth::guard('api')->user();
        if (!$user || $user->role !== 'admin') {
            abort(response()->json(['message' => 'Forbidden: Admin access required.'], 403));
        }
        return $user;
    }

    public function index(Request $request)
    {
        $this->ensureAdmin();

        $query = User::where('role', 'recruiter')->orderBy('created_at', 'desc');
        if ($request->has('approved')) {
            $query->where('is_approved', filter_var($request->query('approved'), FILTER_VALIDATE_BOOLEAN));
        }

        $recruiters = $query->get();
        $companyIds = $recruiters->pluck('company_id')->filter()->unique()->values();
        $companies = Company::with('contacts')->whereIn('company_id', $companyIds)->get()->keyBy('company_id');

        $data = $recruiters->map(function ($recruiter) use ($companies) {
            $company = $companies->get($recruiter->company_id);
            return [
                'id' => $recruiter->id,
                'name' => $recruiter->name,
                'email' => $recruiter->email,
                'is_approved' => (bool) $recruiter->is_approved,
                'portal_type' => $recruiter->portal_type,
                'company_id' => $recruiter->company_id,
                'created_at' => $recruiter->created_at?->toIso8601String(),
                'company' => $company,
            ];
        });

        return response()->json(['data' => $data]);
    }

    public function updateApproval(Request $request, $id)
    {
        $this->ensureAdmin();

        $validated = $request->validate([
            'is_approved' => 'required|boolean',
        ]);

        $recruiter = User::where('role', 'recruiter')->findOrFail($id);
        $recruiter->is_approved = $validated['is_approved'];
        $recruiter->save();

        return response()->json([
            'message' => $recruiter->is_approved ? 'Recruiter approved successfully.' : 'Recruiter approval revoked.',
            'data' => $recruiter,
        ]);
    }
}
