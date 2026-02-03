<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SiteConfigResource\Pages;
use App\Filament\Resources\SiteConfigResource\RelationManagers;
use App\Models\SiteConfig;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class SiteConfigResource extends Resource
{
    protected static ?string $model = SiteConfig::class;

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Textarea::make('orgId')
                    ->required()
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('subdomain')
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('customDomain')
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('name')
                    ->required()
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('description')
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('logoUrl')
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('faviconUrl')
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('primaryColor')
                    ->required()
                    ->columnSpanFull(),
                Forms\Components\Textarea::make('ogImageUrl')
                    ->columnSpanFull(),
                Forms\Components\DateTimePicker::make('createdAt')
                    ->required(),
                Forms\Components\DateTimePicker::make('updatedAt')
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('createdAt')
                    ->dateTime()
                    ->sortable(),
                Tables\Columns\TextColumn::make('updatedAt')
                    ->dateTime()
                    ->sortable(),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListSiteConfigs::route('/'),
            'create' => Pages\CreateSiteConfig::route('/create'),
            'edit' => Pages\EditSiteConfig::route('/{record}/edit'),
        ];
    }
}
