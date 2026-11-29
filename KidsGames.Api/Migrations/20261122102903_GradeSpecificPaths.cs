using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KidsGames.Api.Migrations
{
    /// <inheritdoc />
    public partial class GradeSpecificPaths : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "GradeLevel",
                table: "Levels",
                type: "int",
                nullable: false,
                defaultValue: 1);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "GradeLevel",
                table: "Levels");
        }
    }
}
