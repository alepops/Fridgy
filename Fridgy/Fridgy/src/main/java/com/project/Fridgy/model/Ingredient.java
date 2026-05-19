package com.project.Fridgy.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
public class Ingredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String name;
    private String symbol;

    @JsonIgnore
    @ManyToMany(mappedBy = "ingredientList")
    private List<Recipe> recipes;

    public Ingredient() {}

    public Ingredient(long id, String name, String symbol, List<Recipe> recipes) {
        this.id = id;
        this.name = name;
        this.symbol = symbol;
        this.recipes = recipes;
    }

    public Ingredient(String name, String symbol) {
        this.name = name;
        this.symbol = symbol;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSymbol() {
        return symbol;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public List<Recipe> getRecipes() {
        return recipes;
    }

    public void setRecipes(List<Recipe> recipes) {
        this.recipes = recipes;
    }
}
