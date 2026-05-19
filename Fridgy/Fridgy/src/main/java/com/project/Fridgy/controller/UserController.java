package com.project.Fridgy.controller;

import com.project.Fridgy.dto.UserDTO;
import com.project.Fridgy.mapper.UserMapper;
import com.project.Fridgy.model.Recipe;
import com.project.Fridgy.model.User;
import com.project.Fridgy.service.JwtService;
import com.project.Fridgy.service.RecipeService;
import com.project.Fridgy.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private  UserService userService;

    @Autowired
    private  JwtService jwtService;

    @Autowired
    private  RecipeService recipeService;

    public UserController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDTO> getLoggedUser(@RequestHeader("Authorization") String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String token = authHeader.substring(7);

        if (jwtService.isTokenExpired(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String email = jwtService.extractEmail(token);

        User user = userService.getUserByEmail(email)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        UserDTO dto = UserMapper.userToUserDTO(user);

        return ResponseEntity.ok(dto);
    }

    // Adauga reteta la favorite
    @PostMapping("/me/favorites/{recipeId}")
    public ResponseEntity<String> addFavoriteRecipe(@RequestHeader("Authorization") String authHeader,
                                                    @PathVariable Long recipeId) {
        String email = extractEmailFromToken(authHeader);
        if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        String response = userService.addFavoriteRecipe(email, recipeId);
        return ResponseEntity.ok(response);
    }

    // Sterge reteta de la favorite
    @DeleteMapping("/me/favorites/{recipeId}")
    public ResponseEntity<String> removeFavoriteRecipe(@RequestHeader("Authorization") String authHeader,
                                                       @PathVariable Long recipeId) {
        String email = extractEmailFromToken(authHeader);
        if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        String response = userService.removeFavoriteRecipe(email, recipeId);
        return ResponseEntity.ok(response);
    }

    // Toate favoritele
    @GetMapping("/me/favorites")
    public ResponseEntity<List<Recipe>> getFavoriteRecipes(@RequestHeader("Authorization") String authHeader) {
        String email = extractEmailFromToken(authHeader);
        if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        List<Recipe> favorites = userService.getFavoriteRecipes(email);
        return ResponseEntity.ok(favorites);
    }

    // Extrage email-ul din token
    private String extractEmailFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        String token = authHeader.substring(7);
        if (jwtService.isTokenExpired(token)) return null;
        return jwtService.extractEmail(token);
    }

}
