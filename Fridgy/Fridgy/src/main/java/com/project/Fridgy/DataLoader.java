package com.project.Fridgy;

import com.project.Fridgy.model.Ingredient;
import com.project.Fridgy.model.Recipe;
import com.project.Fridgy.model.Role;
import com.project.Fridgy.model.User;
import com.project.Fridgy.repository.IngredientRepository;
import com.project.Fridgy.repository.RecipeRepository;
import com.project.Fridgy.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final IngredientRepository ingredientRepository;
    private final RecipeRepository recipeRepository;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(UserRepository userRepository,
                      IngredientRepository ingredientRepository,
                      RecipeRepository recipeRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.ingredientRepository = ingredientRepository;
        this.recipeRepository = recipeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // evită inserări duplicate
        if (userRepository.existsByEmail("admin@example.com")) {
            return;
        }

        // Users
        User admin = new User();
        admin.setName("Admin");
        admin.setEmail("admin@example.com");
        admin.setPassword(passwordEncoder.encode("admin"));
        admin.setRole(Role.ADMIN);

        User alice = new User();
        alice.setName("Alice");
        alice.setEmail("alice@example.com");
        alice.setPassword(passwordEncoder.encode("password"));
        alice.setRole(Role.REGULAR);

        userRepository.saveAll(Arrays.asList(admin, alice));

        // Ingredients
        Ingredient salt = new Ingredient("Salt", "S");
        Ingredient pepper = new Ingredient("Pepper", "P");
        Ingredient tomato = new Ingredient("Tomato", "T");
        Ingredient cheese = new Ingredient("Cheese", "C");

        ingredientRepository.saveAll(Arrays.asList(salt, pepper, tomato, cheese));

        // Recipe
        Recipe bruschetta = new Recipe();
        bruschetta.setTitle("Simple Bruschetta");
        bruschetta.setInstructions("Chop tomatoes, mix with salt and pepper, serve on toasted bread.");

        List<Ingredient> ingrList = new ArrayList<>();
        ingrList.add(tomato);
        ingrList.add(salt);
        ingrList.add(pepper);

        bruschetta.setIngredientList(ingrList);
        // setează user owner (Alice)
        bruschetta.setUser(alice);

        recipeRepository.save(bruschetta);

        System.out.println("[DataLoader] Seeded users, ingredients and a sample recipe.");
    }
}
