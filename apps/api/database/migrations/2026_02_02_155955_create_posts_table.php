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
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->onDelete('cascade');
            $table->string('title');
            $table->string('slug');
            $table->json('content')->nullable();
            $table->text('html')->nullable();
            $table->string('image')->nullable();
            $table->string('status')->default('DRAFT');
            $table->foreignId('author_id')->constrained('users')->onDelete('cascade');
            $table->string('seoTitle')->nullable();
            $table->text('seoDescription')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'slug']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
