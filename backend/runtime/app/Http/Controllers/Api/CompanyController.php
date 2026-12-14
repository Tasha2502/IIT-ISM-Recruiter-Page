<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CompanyController extends Controller
{
    public function index()
    {
        $user = Auth::guard('api')->user();
        if ($user->role === 'recruiter') {
            return response()->json(Company::where('company_id', $user->company_id)->paginate());
        }
        return response()->json(Company::paginate());
    }

    public function show($id)
    {
        $user = Auth::guard('api')->user();
        if ($user->role === 'recruiter' && (int) $id !== (int) $user->company_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return response()->json(Company::findOrFail($id));
    }

    public function store(Request $request)
    {
        $user = Auth::guard('api')->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Only admin can create company'], 403);
        }

        $data = $request->validate([
            'name' => 'required|string', 'website' => 'nullable|url', 'postal_address' => 'nullable|string',
            'employee_count' => 'nullable|integer', 'sector' => 'nullable|string', 'allow_nirf_sharing' => 'boolean'
        ]);
        return response()->json(Company::create($data), 201);
    }

    public function update(Request $request, $id)
    {
        $user = Auth::guard('api')->user();
        if ($user->role === 'recruiter' && (int) $id !== (int) $user->company_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $company = Company::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'website' => 'nullable|url|max:255',
            'postal_address' => 'nullable|string|max:500',
            'employee_count' => 'nullable|integer|min:1',
            'sector' => 'nullable|string|max:255',
            'sectors' => 'nullable|array',
            'allow_nirf_sharing' => 'boolean',
            'street' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:20',
            'phone' => 'nullable|string|max:20',
            'landline' => 'nullable|string|max:20',
            'social_media' => 'nullable|string|max:255',
            'established_year' => 'nullable|integer|min:1800|max:2100',
            'annual_turnover' => 'nullable|string|max:255',
        ]);
        $company->update($data);
        return response()->json($company);
    }

    public function destroy($id)
    {
        $user = Auth::guard('api')->user();
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Only admin can delete company'], 403);
        }

        Company::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
