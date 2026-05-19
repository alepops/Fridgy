package com.project.Fridgy.repository;

import com.project.Fridgy.model.Recipe;
import org.hibernate.cache.spi.support.AbstractReadWriteAccess;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecipeRepository extends JpaRepository<Recipe, Long> {
    Recipe findTopByOrderByIdDesc();
    List<Recipe> findByUserId(int id);
}
