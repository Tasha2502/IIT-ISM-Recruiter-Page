<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contact_person', function (Blueprint $table) {
            if (!Schema::hasColumn('contact_person', 'employer_company_name')) {
                $table->string('employer_company_name')->nullable()->after('company_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('contact_person', function (Blueprint $table) {
            if (Schema::hasColumn('contact_person', 'employer_company_name')) {
                $table->dropColumn('employer_company_name');
            }
        });
    }
};
