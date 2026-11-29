using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KidsGames.Api.Migrations
{
    /// <inheritdoc />
    public partial class LevelQuestionsAreIndependent : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Levels_Categories_CategoryId",
                table: "Levels");

            migrationBuilder.DropForeignKey(
                name: "FK_Words_Categories_CategoryId",
                table: "Words");

            migrationBuilder.AlterColumn<int>(
                name: "CategoryId", table: "Levels", type: "int", nullable: true,
                oldClrType: typeof(int), oldType: "int");
            migrationBuilder.AlterColumn<int>(
                name: "CategoryId", table: "Words", type: "int", nullable: true,
                oldClrType: typeof(int), oldType: "int");

            migrationBuilder.AddForeignKey(
                name: "FK_Levels_Categories_CategoryId",
                table: "Levels",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Words_Categories_CategoryId",
                table: "Words",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Levels_Categories_CategoryId",
                table: "Levels");

            migrationBuilder.DropForeignKey(
                name: "FK_Words_Categories_CategoryId",
                table: "Words");

            migrationBuilder.AlterColumn<int>(
                name: "CategoryId", table: "Words", type: "int", nullable: false, defaultValue: 0,
                oldClrType: typeof(int), oldType: "int", oldNullable: true);
            migrationBuilder.AlterColumn<int>(
                name: "CategoryId", table: "Levels", type: "int", nullable: false, defaultValue: 0,
                oldClrType: typeof(int), oldType: "int", oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Levels_Categories_CategoryId",
                table: "Levels",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Words_Categories_CategoryId",
                table: "Words",
                column: "CategoryId",
                principalTable: "Categories",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
