<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('attendance_logs', function (Blueprint $table) {
            if (!Schema::hasColumn('attendance_logs', 'log_date')) {
                $table->date('log_date')->nullable()->after('log_type');
                $table->index('log_date');
            }
        });

        // Backfill existing records with the date from timestamp
        DB::statement('UPDATE attendance_logs SET log_date = DATE(timestamp) WHERE log_date IS NULL');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('attendance_logs', function (Blueprint $table) {
            if (Schema::hasColumn('attendance_logs', 'log_date')) {
                $table->dropIndex(['log_date']);
                $table->dropColumn('log_date');
            }
        });
    }
};
