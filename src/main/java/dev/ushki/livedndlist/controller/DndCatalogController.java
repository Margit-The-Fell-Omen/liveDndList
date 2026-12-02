package dev.ushki.livedndlist.controller;

import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundBenefitResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndBackgroundResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndClassResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndFeatResponse;
import dev.ushki.livedndlist.dto.dnd.response.DndRaceResponse;
import dev.ushki.livedndlist.dto.response.ApiResponse;
import dev.ushki.livedndlist.service.DndBackgroundService;
import dev.ushki.livedndlist.service.DndClassService;
import dev.ushki.livedndlist.service.DndFeatService;
import dev.ushki.livedndlist.service.DndRaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog")
@RequiredArgsConstructor
@Tag(name = "D&D Catalog", description = "Read-only D&D catalog sourced from bundled data files")
@SecurityRequirement(name = "bearerAuth")
public class DndCatalogController {

  private final DndClassService classService;
  private final DndRaceService raceService;
  private final DndBackgroundService backgroundService;
  private final DndFeatService featService;

  @GetMapping("/classes")
  @Operation(summary = "List all classes")
  public ApiResponse<List<DndClassResponse>> getClasses() {
    return ApiResponse.success(classService.getAllClasses());
  }

  @GetMapping("/races")
  @Operation(summary = "List all races")
  public ApiResponse<List<DndRaceResponse>> getRaces() {
    return ApiResponse.success(raceService.getAllRaces());
  }

  @GetMapping("/backgrounds")
  @Operation(summary = "List all backgrounds")
  public ApiResponse<List<DndBackgroundResponse>> getBackgrounds() {
    return ApiResponse.success(backgroundService.getAllBackgrounds());
  }

  @GetMapping("/backgrounds/{key}/benefits")
  @Operation(summary = "List benefits of a background")
  public ApiResponse<List<DndBackgroundBenefitResponse>> getBackgroundBenefits(
      @PathVariable String key) {
    return ApiResponse.success(backgroundService.getBenefitsByBackground(key));
  }

  @GetMapping("/feats")
  @Operation(summary = "List all feats")
  public ApiResponse<List<DndFeatResponse>> getFeats() {
    return ApiResponse.success(featService.getAllFeats());
  }
}
