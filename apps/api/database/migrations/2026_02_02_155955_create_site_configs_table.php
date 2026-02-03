<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('site_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->onDelete('cascade');
            $table->string('subdomain')->unique()->nullable();
            $table->string('customDomain')->unique()->nullable();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('logoUrl')->nullable();
            $table->string('faviconUrl')->nullable();
            $table->string('primaryColor')->default('#000000');
            $table->string('ogImageUrl')->nullable();
            $table->timestamps();


        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_configs');
    }
};
