<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RecruitmentCycle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RecruitmentCycleController extends Controller
{
    public function index() { return response()->json(RecruitmentCycle::paginate()); }
    public function show($id) { return response()->json(RecruitmentCycle::findOrFail($id)); }

    public function store(Request $request)
    {
        if (Auth::guard('api')->user()?->role !== 'admin') {
            return response()->json(['message' => 'Only admin can create recruitment cycles'], 403);
        }

        $data = $request->validate([
            'name' => 'required|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_active' => 'boolean',
        ]);
        return response()->json(RecruitmentCycle::create($data), 201);
    }

    public function update(Request $request, $id)
    {
        if (Auth::guard('api')->user()?->role !== 'admin') {
            return response()->json(['message' => 'Only admin can update recruitment cycles'], 403);
        }

        $cycle = RecruitmentCycle::findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_active' => 'boolean',
        ]);
        $cycle->update($data);
        return response()->json($cycle);
    }

    public function destroy($id)
    {
        if (Auth::guard('api')->user()?->role !== 'admin') {
            return response()->json(['message' => 'Only admin can delete recruitment cycles'], 403);
        }

        RecruitmentCycle::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
